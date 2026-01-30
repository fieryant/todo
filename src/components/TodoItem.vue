<script setup lang="ts">
import type { Todo } from '../services/todoService';

const props = defineProps<{
  todo: Todo;
}>();

const emit = defineEmits<{
  (e: 'toggle', todo: Todo): void;
  (e: 'delete', id: string): void;
}>();

const priorityColors = {
  low: 'text-info bg-info/10',
  medium: 'text-warning bg-warning/10',
  high: 'text-danger bg-danger/10'
};

const formatDate = (dateStr: string | null) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};
</script>

<template>
  <div 
    class="group flex items-center justify-between p-4 bg-white/[0.03] border border-white/5 rounded-2xl mb-3 transition-all duration-300 hover:bg-white/[0.06] hover:border-white/10 hover:translate-x-1"
    :class="{ 'opacity-60': todo.is_completed }"
  >
    <div class="flex items-center gap-4 flex-1 min-w-0">
      <div 
        @click="emit('toggle', todo)"
        class="w-6 h-6 rounded-lg border-2 border-white/20 flex items-center justify-center cursor-pointer transition-all shrink-0"
        :class="{ 'bg-primary border-primary': todo.is_completed }"
      >
        <svg v-if="todo.is_completed" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
      </div>
      
      <div class="flex flex-col min-w-0">
        <span 
          class="text-base font-medium transition-all truncate"
          :class="{ 'line-through text-text-dim': todo.is_completed }"
        >
          {{ todo.name }}
        </span>
        <div class="flex items-center gap-2 mt-1">
          <span 
            v-if="todo.project" 
            class="text-[10px] uppercase tracking-wider font-bold text-text-dim/60"
          >
            {{ todo.project }}
          </span>
          <span v-if="todo.due_date" class="text-[10px] text-primary font-medium flex items-center gap-1">
            <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
            {{ formatDate(todo.due_date) }}
          </span>
        </div>
      </div>
    </div>

    <div class="flex items-center gap-3 shrink-0">
      <span 
        v-if="todo.priority" 
        :class="['text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-tight', priorityColors[todo.priority]]"
      >
        {{ todo.priority }}
      </span>
      
      <button 
        @click="emit('delete', todo.id)"
        class="w-8 h-8 flex items-center justify-center text-text-dim hover:text-danger hover:bg-danger/10 rounded-lg transition-all opacity-0 group-hover:opacity-100"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
      </button>
    </div>
  </div>
</template>
