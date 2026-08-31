<script setup lang="ts">
import type { App } from '@valoric/kernel/ir';
import { nextTick, ref, watch } from 'vue';
import { applyEdit } from '../lib/edit';

const props = defineProps<{
  app: App;
  selectedId: string | null;
}>();

const emit = defineEmits<{
  mutate: [app: App];
  select: [nodeId: string | null];
}>();

const messages = ref<
  Array<{ role: 'user' | 'assistant'; content: string; streaming?: boolean }>
>([]);
const input = ref('');
const loading = ref(false);
const chatRef = ref<HTMLElement | null>(null);

// Quick actions for common edits
const quickActions = [
  { label: 'Add pricing section', prompt: 'add pricing section' },
  { label: 'Make it minimal', prompt: 'make it minimal' },
  { label: 'Add testimonials', prompt: 'add testimonials' },
  { label: 'Add footer', prompt: 'add footer' },
  { label: 'Improve hero', prompt: 'improve hero' },
  { label: 'Add contact form', prompt: 'add contact form' },
  { label: 'Add features', prompt: 'add features section' },
  { label: 'Make spacious', prompt: 'make it more spacious' },
];

function scrollToBottom() {
  nextTick(() => {
    if (chatRef.value) {
      chatRef.value.scrollTop = chatRef.value.scrollHeight;
    }
  });
}

watch(messages, scrollToBottom, { deep: true });

// To swap for real AI: replace the setTimeout body with:
//   const result = await $fetch<{ app: App; reply: string }>('/api/edit', { ... })
function send(message?: string) {
  const text = message || input.value.trim();
  if (!text || loading.value) return;

  messages.value.push({ role: 'user', content: text });
  input.value = '';
  loading.value = true;

  // Simulate processing delay for UX feel
  setTimeout(() => {
    try {
      const result = applyEdit(props.app, text, props.selectedId);
      emit('mutate', result.app);
      // Stream the reply word by word
      const words = result.reply.split(' ');
      let i = 0;
      const streamInterval = setInterval(() => {
        if (i < words.length) {
          const partial = words.slice(0, i + 1).join(' ');
          const existing = messages.value.find(
            (m) => m.role === 'assistant' && m.streaming,
          );
          if (existing) {
            existing.content = partial;
          } else {
            messages.value.push({
              role: 'assistant',
              content: partial,
              streaming: true,
            });
          }
          i++;
        } else {
          clearInterval(streamInterval);
          const last = messages.value.find((m) => m.streaming);
          if (last) delete last.streaming;
          loading.value = false;
        }
      }, 40);
    } catch (e: any) {
      messages.value.push({
        role: 'assistant',
        content: "Sorry, couldn't apply that edit. Try rephrasing.",
      });
      loading.value = false;
    }
  }, 400);
}

function clearChat() {
  messages.value = [];
}
</script>

<template>
  <div class="ai-chat">
    <div class="chat-header">
      <span class="chat-title">AI Edit</span>
      <button v-if="messages.length > 0" class="chat-clear" @click="clearChat" title="Clear">×</button>
    </div>

    <!-- Quick actions -->
    <div v-if="messages.length === 0" class="chat-quick">
      <span class="quick-label">Quick edits</span>
      <div class="quick-grid">
        <button
          v-for="action in quickActions"
          :key="action.label"
          class="quick-btn"
          @click="send(action.prompt)"
        >{{ action.label }}</button>
      </div>
    </div>

    <!-- Messages -->
    <div ref="chatRef" class="chat-messages">
      <div
        v-for="(msg, i) in messages"
        :key="i"
        class="chat-msg"
        :class="`chat-${msg.role}`"
      >
        <span class="msg-role">{{ msg.role === 'user' ? 'You' : 'AI' }}</span>
        <span class="msg-text">{{ msg.content }}<span v-if="msg.streaming" class="stream-cursor">|</span></span>
      </div>
      <div v-if="loading" class="chat-msg chat-assistant">
        <span class="msg-role">AI</span>
        <span class="msg-typing">
          <span></span><span></span><span></span>
        </span>
      </div>
    </div>

    <!-- Input -->
    <form class="chat-input" @submit.prevent="send()">
      <input
        v-model="input"
        class="chat-input-field"
        placeholder="Describe what to change…"
        :disabled="loading"
      />
      <button class="chat-send" :disabled="!input.trim() || loading" type="submit">
        →
      </button>
    </form>
  </div>
</template>

<style scoped>
.ai-chat {
  display: flex;
  flex-direction: column;
  height: 100%;
  border-top: 1px solid var(--ink-10);
}

.chat-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
}
.chat-title {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--ink-50);
}
.chat-clear {
  border: none;
  background: none;
  color: var(--ink-30);
  font-size: 18px;
  cursor: pointer;
  padding: 2px 6px;
  border-radius: 4px;
}
.chat-clear:hover {
  background: var(--ink-8);
  color: var(--ink-60);
}

/* Quick actions */
.chat-quick {
  padding: 0 16px 12px;
}
.quick-label {
  display: block;
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--ink-40);
  margin-bottom: 8px;
}
.quick-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 5px;
}
.quick-btn {
  border: 1px solid var(--ink-15);
  background: var(--paper-10);
  border-radius: 6px;
  padding: 7px 8px;
  font-size: 11px;
  font-weight: 500;
  color: var(--ink-60);
  cursor: pointer;
  transition: all 0.12s;
  text-align: left;
}
.quick-btn:hover {
  border-color: var(--accent);
  color: var(--accent);
  background: color-mix(in srgb, var(--accent) 4%, transparent);
}

/* Messages */
.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 8px 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 0;
}
.chat-msg {
  display: flex;
  flex-direction: column;
  gap: 3px;
  max-width: 100%;
}
.msg-role {
  font-size: 9px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--ink-35);
}
.msg-text {
  font-size: 12px;
  line-height: 1.5;
  color: var(--ink-80);
  white-space: pre-wrap;
  word-break: break-word;
}
.chat-user .msg-text {
  background: var(--ink-8);
  padding: 8px 10px;
  border-radius: 8px 8px 8px 2px;
  align-self: flex-end;
}
.chat-assistant .msg-text {
  background: color-mix(in srgb, var(--accent) 6%, transparent);
  padding: 8px 10px;
  border-radius: 8px 8px 2px 8px;
}

/* Typing indicator */
.msg-typing {
  display: flex;
  gap: 4px;
  padding: 8px 10px;
}
.msg-typing span {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--ink-30);
  animation: bounce 1.4s infinite;
}
.msg-typing span:nth-child(2) { animation-delay: 0.2s; }
.msg-typing span:nth-child(3) { animation-delay: 0.4s; }
@keyframes bounce {
  0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
  40% { transform: scale(1); opacity: 1; }
}
.stream-cursor { display: inline-block; width: 1px; margin-left: 1px; color: var(--accent); animation: blink 0.8s infinite; }
@keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }

/* Input */
.chat-input {
  display: flex;
  gap: 6px;
  padding: 10px 12px;
  border-top: 1px solid var(--ink-10);
}
.chat-input-field {
  flex: 1;
  border: 1px solid var(--ink-15);
  border-radius: 8px;
  padding: 8px 12px;
  font-size: 12px;
  font-family: inherit;
  color: var(--ink-100);
  background: var(--paper-10);
  outline: none;
  transition: border-color 0.12s;
}
.chat-input-field:focus {
  border-color: var(--accent);
}
.chat-input-field::placeholder {
  color: var(--ink-35);
}
.chat-send {
  width: 34px;
  height: 34px;
  border: none;
  background: var(--ink-100);
  color: var(--paper-10);
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.12s;
  display: flex;
  align-items: center;
  justify-content: center;
}
.chat-send:hover:not(:disabled) {
  opacity: 0.85;
}
.chat-send:disabled {
  opacity: 0.3;
  cursor: default;
}
</style>
