<script setup lang="ts">
import type { Priority } from '../services/todoService';

export type StatusFilter = 'all' | 'completed' | 'incomplete';

const props = defineProps<{
  projects: string[];
  activeProject: string | null;
  activePriority: Priority | 'all';
  activeStatus: StatusFilter;
}>();

const emit = defineEmits<{
  (e: 'setProject', project: string | null): void;
  (e: 'setPriority', priority: Priority | 'all'): void;
  (e: 'setStatus', status: StatusFilter): void;
}>();

const priorities: (Priority | 'all')[] = ['all', 'high', 'medium', 'low'];
const statuses: { label: string; value: StatusFilter }[] = [
  { label: 'All Tasks', value: 'all' },
  { label: 'Completed', value: 'completed' },
  { label: 'Incomplete', value: 'incomplete' }
];
</script>

<template>
  <div class="w-64 shrink-0 flex flex-col gap-8">
    <!-- Status Section -->
    <section>
      <h3 class="text-xs font-bold uppercase tracking-widest text-text-dim mb-4 px-2">Status</h3>
      <div class="flex flex-col gap-1">
        <button 
          v-for="status in statuses" 
          :key="status.value"
          @click="emit('setStatus', status.value)"
          :class="['text-left px-3 py-2 rounded-xl transition-all font-medium', activeStatus === status.value ? 'bg-primary/20 text-primary' : 'text-text-muted hover:bg-white/5']"
        >
          {{ status.label }}
        </button>
      </div>
    </section>

    <!-- Projects Section -->
    <section>
      <h3 class="text-xs font-bold uppercase tracking-widest text-text-dim mb-4 px-2">Projects</h3>
      <div class="flex flex-col gap-1">
        <button 
          @click="emit('setProject', null)"
          :class="['text-left px-3 py-2 rounded-xl transition-all font-medium', !activeProject ? 'bg-primary/20 text-primary' : 'text-text-muted hover:bg-white/5']"
        >
          All Projects
        </button>
        <button 
          v-for="project in projects" 
          :key="project"
          @click="emit('setProject', project)"
          :class="['text-left px-3 py-2 rounded-xl transition-all font-medium', activeProject === project ? 'bg-primary/20 text-primary' : 'text-text-muted hover:bg-white/5']"
        >
          {{ project }}
        </button>
      </div>
    </section>

    <!-- Priority Section -->
    <section>
      <h3 class="text-xs font-bold uppercase tracking-widest text-text-dim mb-4 px-2">Priority</h3>
      <div class="flex flex-col gap-1">
        <button 
          v-for="priority in priorities" 
          :key="priority"
          @click="emit('setPriority', priority)"
          :class="[
            'text-left px-3 py-2 rounded-xl transition-all font-medium capitalize', 
            activePriority === priority ? 'bg-primary/20 text-primary' : 'text-text-muted hover:bg-white/5'
          ]"
        >
          {{ priority }}
        </button>
      </div>
    </section>
  </div>
</template>
