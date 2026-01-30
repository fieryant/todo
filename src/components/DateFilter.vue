<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';

export type DateFilter = 'all' | 'today' | 'yesterday' | 'week';

const props = defineProps<{
  activeFilter: DateFilter;
}>();

const emit = defineEmits<{
  (e: 'setFilter', filter: DateFilter): void;
}>();

const isOpen = ref(false);
const dropdownRef = ref<HTMLElement | null>(null);

const filters: { label: string; value: DateFilter }[] = [
  { label: 'All Time', value: 'all' },
  { label: 'Today', value: 'today' },
  { label: 'Yesterday', value: 'yesterday' },
  { label: 'This Week', value: 'week' }
];

const toggleDropdown = () => {
  isOpen.value = !isOpen.value;
};

const selectFilter = (filter: DateFilter) => {
  emit('setFilter', filter);
  isOpen.value = false;
};

const handleClickOutside = (event: MouseEvent) => {
  if (dropdownRef.value && !dropdownRef.value.contains(event.target as Node)) {
    isOpen.value = false;
  }
};

onMounted(() => {
  document.addEventListener('mousedown', handleClickOutside);
});

onUnmounted(() => {
  document.removeEventListener('mousedown', handleClickOutside);
});

const getActiveLabel = () => {
  return filters.find(f => f.value === props.activeFilter)?.label || 'Filter Date';
};
</script>

<template>
  <div class="relative" ref="dropdownRef">
    <button 
      @click="toggleDropdown"
      class="flex items-center gap-2 bg-white/5 border border-white/5 rounded-xl px-4 py-2 text-sm font-semibold hover:bg-white/10 transition-all text-text-muted hover:text-white"
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
      {{ getActiveLabel() }}
      <svg 
        xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"
        :class="['transition-transform duration-300', isOpen ? 'rotate-180' : '']"
      >
        <polyline points="6 9 12 15 18 9"></polyline>
      </svg>
    </button>

    <transition name="dropdown">
      <div 
        v-if="isOpen" 
        class="absolute top-full left-0 mt-2 w-48 bg-slate-900 border border-white/10 rounded-2xl shadow-2xl p-2 z-[60] backdrop-blur-xl"
      >
        <button 
          v-for="filter in filters" 
          :key="filter.value"
          @click="selectFilter(filter.value)"
          :class="[
            'w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium transition-all mb-1 last:mb-0',
            activeFilter === filter.value ? 'bg-primary text-white' : 'text-text-muted hover:bg-white/5 hover:text-white'
          ]"
        >
          {{ filter.label }}
        </button>
      </div>
    </transition>
  </div>
</template>

<style scoped>
.dropdown-enter-active,
.dropdown-leave-active {
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-10px) scale(0.95);
}
</style>
