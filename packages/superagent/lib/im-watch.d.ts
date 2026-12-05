import { S as ChannelRef, U as Trigger } from "./intake-CipeOH4z.js";
import { h as SourceRegistry, t as SourceKind } from "./kind-CCuq_zgT.js";
import { Context } from "@deepseek-ai/cordis";
import { z } from "zod";
declare const SOURCE = "im";
/** Event v1 of the dshIm exclusive-consumer contract. */
declare const EventSchema: z.ZodObject<{
  channel: z.ZodOptional<z.ZodString>;
  botId: z.ZodString;
  fingerprint: z.ZodOptional<z.ZodString>;
  eventId: z.ZodString;
  messageId: z.ZodString;
  actor: z.ZodObject<{
    kind: z.ZodDefault<z.ZodString>;
    id: z.ZodString;
  }, z.core.$loose>;
  conversation: z.ZodObject<{
    kind: z.ZodEnum<{
      group: "group";
      dm: "dm";
    }>;
    id: z.ZodString;
  }, z.core.$loose>;
  mentions: z.ZodDefault<z.ZodArray<z.ZodObject<{
    id: z.ZodString;
    key: z.ZodOptional<z.ZodString>;
    name: z.ZodOptional<z.ZodString>;
  }, z.core.$loose>>>;
  mentionedAccount: z.ZodDefault<z.ZodBoolean>;
  at: z.ZodString;
  text: z.ZodDefault<z.ZodString>;
  reply: z.ZodObject<{
    messageId: z.ZodString;
    conversationId: z.ZodString;
    actorId: z.ZodString;
    threadId: z.ZodOptional<z.ZodString>;
    rootId: z.ZodOptional<z.ZodString>;
    parentId: z.ZodOptional<z.ZodString>;
  }, z.core.$loose>;
}, z.core.$loose>;
type ImEvent = z.infer<typeof EventSchema>;
type ReplyRoute = ImEvent['reply'];
declare const ImConfigSchema: z.ZodObject<{
  botId: z.ZodDefault<z.ZodString>;
  chats: z.ZodDefault<z.ZodArray<z.ZodObject<{
    conversationId: z.ZodString;
    name: z.ZodOptional<z.ZodString>;
    listen: z.ZodEnum<{
      mentions: "mentions";
      all: "all";
    }>;
  }, z.core.$strict>>>;
  directMessages: z.ZodDefault<z.ZodBoolean>;
  otherChats: z.ZodDefault<z.ZodEnum<{
    mentions: "mentions";
    none: "none";
  }>>;
  readPageSize: z.ZodDefault<z.ZodNumber>;
}, z.core.$strict>;
type ImConfig = z.infer<typeof ImConfigSchema>;
/** Deterministic trigger ID: every read path for one message produces the same ID. */
declare const imTriggerId: (messageId: string) => string;
declare const imThreadId: (conversationId: string, rootId: string | undefined, messageId: string) => string;
declare const imChannel: (event: ImEvent) => ChannelRef;
declare const replyFromAddress: (address: Record<string, string>) => ReplyRoute;
/** Converts a dshIm event into a Trigger; the bot's own messages produce none. */
declare function imTrigger(input: unknown, selfIds: Set<string>): Trigger | undefined;
declare const imKind: SourceKind<ImConfig>;
/** Returns the IM Source's settings, falling back to schema defaults while the plugin is disabled. */
declare const imSettings: (sources: SourceRegistry) => ImConfig;
declare const name = "dsh-superagent-im";
declare const inject: string[];
declare function apply(ctx: Context): void;
export { ImConfig, ImEvent, ReplyRoute, SOURCE, apply, imChannel, imKind, imSettings, imThreadId, imTrigger, imTriggerId, inject, name, replyFromAddress };