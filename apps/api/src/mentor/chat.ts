// Complete history and tool results are retained; provider completion is reported explicitly.

import { detectCrisis, SUPPORT_MESSAGE, SUPPORT_RESOURCES } from '@aura/engine';
import { isBookQuestion, bookSourceAnswer } from '../ai/sourceQuestion.js';
import type { BirthData } from '@aura/engine';
import { modelFor } from './policy.js';
import { generate, MentorUnavailable, type GeminiContent, type FunctionDeclaration } from './gemini.js';
import { buildPrompt } from './prompt.js';
import {
  MENTOR_TOOLS, birthInstantUTC, chartFor, runTool,
  type MentorContext, type MentorPlan,
} from './tools.js';
import { validateReply, violationLogLine, type Violation } from './validate.js';

/** A turn as the client stores it. `assistant` text is what was shown, never a tool payload. */
export interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

export interface MentorRequest {
  birth: BirthData;
  plans: MentorPlan[];
  /** The whole thread, oldest first, ending with the user's new message. */
  messages: ChatTurn[];
  now?: Date;
  signal?: AbortSignal;
}

export interface MentorReply {
  reply: string;
  /** Tool names in call order, so the UI can show what the answer was actually read from. */
  toolsUsed: string[];
  model: string;
  /** Set when the reply was produced without the model: crisis routing. */
  intercepted?: 'crisis';
  /** Ungrounded dates/durations. Never blocks; the UI marks the message. */
  violations: Violation[];
  usage: { input: number; output: number; total: number };
  complete?: boolean;
  finishReason?: string;
  sources?: ReturnType<typeof bookSourceAnswer>['sources'];
}


/** Gemini's `functionDeclarations` are Anthropic's `input_schema` under another name. */
const TOOL_DECLARATIONS: FunctionDeclaration[] = MENTOR_TOOLS.map((t) => ({
  name: t.name,
  description: t.description,
  parameters: t.input_schema as Record<string, unknown>,
}));

const CRISIS_REPLY = `${SUPPORT_MESSAGE}\n\n${SUPPORT_RESOURCES
  .map((r) => `• ${r.region} — ${r.label}: ${r.contact}`)
  .join('\n')}`;

export async function runMentorTurn(req: MentorRequest): Promise<MentorReply> {
  const now = req.now ?? new Date();
  const lastUser = [...req.messages].reverse().find((m) => m.role === 'user');

  if (detectCrisis(lastUser?.text)) {
    return {
      reply: CRISIS_REPLY,
      toolsUsed: [],
      model: 'none',
      intercepted: 'crisis',
      violations: [],
      usage: { input: 0, output: 0, total: 0 },
    };
  }

  if (isBookQuestion(lastUser?.text ?? '')) return sourceMentorReply(lastUser!.text);

  const chart = chartFor(req.birth);
  const ctx: MentorContext = {
    chart,
    birth: birthInstantUTC(req.birth),
    plans: req.plans,
    now,
  };

  const { system, grounding } = buildPrompt(ctx);
  const model = modelFor('default');
  const contents: GeminiContent[] = req.messages.map((m) => ({
    role: m.role === 'user' ? 'user' as const : 'model' as const,
    parts: [{ text: m.text }],
  }));

  const toolsUsed: string[] = [];
  const usage = { input: 0, output: 0, total: 0 };
  let text = '';
  let finishReason: string | undefined;

  for (;;) {
    req.signal?.throwIfAborted();
    const out = await generate({
      model, system, contents, tools: TOOL_DECLARATIONS, signal: req.signal,
    });
    usage.input += out.usage.input;
    usage.output += out.usage.output;
    usage.total += out.usage.total;

    if (out.functionCalls.length === 0) {
      text = out.text;
      finishReason = out.finishReason;
      break;
    }

    // The model turn goes back EXACTLY as it arrived — thought signatures included.
    contents.push(out.content);
    contents.push({
      role: 'user',
      parts: out.functionCalls.map((call) => {
        toolsUsed.push(call.name);
        const outcome = runTool(call.name, call.args, ctx);
        // Both success and failure are grounding: an error the model repeats is still text
        // we supplied, and repeating it is the correct behaviour.
        grounding.push(JSON.stringify(outcome));
        return {
          functionResponse: {
            name: call.name,
            ...(call.id ? { id: call.id } : {}),
            response: outcome as unknown as Record<string, unknown>,
          },
        };
      }),
    });

  }

  if (!text) {
    throw new MentorUnavailable('The Mentor came back empty. Ask again in a moment.', 502);
  }

  const validation = validateReply({
    reply: text,
    grounding,
    userText: lastUser?.text ?? '',
    toolCalls: toolsUsed.length,
  });
  if (!validation.ok) {
    console.warn(violationLogLine(validation, {
      threadId: 'client', messageId: String(now.getTime()), model,
    }));
  }

  return { reply: text, toolsUsed, model, violations: validation.violations, usage,
    complete: !finishReason || finishReason === 'STOP', finishReason };
}

/** Source lookup works without a model key or birth details. */
export function sourceMentorReply(question: string): MentorReply {
  const answer = bookSourceAnswer(question);
  return {
    reply: [answer.note, ...answer.sections.map(s => `${s.title}\n\n${s.body.join('\n')}`)].join('\n\n'),
    toolsUsed: ['search_book'], model: 'none', violations: [],
    usage: { input: 0, output: 0, total: 0 }, complete: true, sources: answer.sources,
  };
}
