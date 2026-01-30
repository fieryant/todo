
<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { todoService, type Todo, type Priority } from './services/todoService';
import TodoItem from './components/TodoItem.vue';
import TodoFilter, { type StatusFilter } from './components/TodoFilter.vue';
import DateFilter, { type DateFilter as DateFilterType } from './components/DateFilter.vue';

const todos = ref<Todo[]>([]);
const loading = ref(true);
const isSubmitting = ref(false);

// Form state
const newTodoName = ref('');
const newTodoProject = ref('General');
const newTodoPriority = ref<Priority>('medium');
const newTodoDueDate = ref('');

// Filter state
const activeProject = ref<string | null>(null);
const activePriority = ref<Priority | 'all'>('all');
const activeStatus = ref<StatusFilter>('all');
const activeDateFilter = ref<DateFilterType>('all');

const uniqueProjects = computed(() => {
  const projects = todos.value.map(t => t.project);
  return [...new Set(projects)].filter(p => p !== 'General');
});

const filteredTodos = computed(() => {
  return todos.value.filter(todo => {
    // Project Match
    const projectMatch = !activeProject.value || todo.project === activeProject.value;
    
    // Priority Match
    const priorityMatch = activePriority.value === 'all' || todo.priority === activePriority.value;
    
    // Status Match
    const statusMatch = activeStatus.value === 'all' || 
      (activeStatus.value === 'completed' && todo.is_completed) ||
      (activeStatus.value === 'incomplete' && !todo.is_completed);
    
    // Date Match
    let dateMatch = true;
    if (activeDateFilter.value !== 'all' && todo.due_date) {
      const todoDate = new Date(todo.due_date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      
      const lastWeek = new Date(today);
      lastWeek.setDate(lastWeek.getDate() - 7);

      if (activeDateFilter.value === 'today') {
        dateMatch = todoDate.toDateString() === today.toDateString();
      } else if (activeDateFilter.value === 'yesterday') {
        dateMatch = todoDate.toDateString() === yesterday.toDateString();
      } else if (activeDateFilter.value === 'week') {
        dateMatch = todoDate >= lastWeek && todoDate <= today;
      }
    } else if (activeDateFilter.value !== 'all' && !todo.due_date) {
        dateMatch = false;
    }

    return projectMatch && priorityMatch && statusMatch && dateMatch;
  });
});

async function fetchTodos() {
  loading.value = true;
  try {
    todos.value = await todoService.getTodos();
  } catch (error) {
    console.error('Error fetching todos:', error);
  } finally {
    loading.value = false;
  }
}

async function handleAddTodo() {
  if (!newTodoName.value.trim() || isSubmitting.value) return;
  
  isSubmitting.value = true;
  try {
    const newTodo = await todoService.addTodo({
      name: newTodoName.value.trim(),
      project: newTodoProject.value || 'General',
      priority: newTodoPriority.value,
      due_date: newTodoDueDate.value || null
    });
    todos.value = [newTodo, ...todos.value];
    
    // Reset form
    newTodoName.value = '';
    newTodoDueDate.value = '';
  } catch (error) {
    console.error('Error adding todo:', error);
  } finally {
    isSubmitting.value = false;
  }
}

async function handleToggleTodo(todo: Todo) {
  try {
    await todoService.updateTodo(todo.id, { is_completed: !todo.is_completed });
    todo.is_completed = !todo.is_completed;
  } catch (error) {
    console.error('Error updating todo:', error);
  }
}

async function handleDeleteTodo(id: string) {
  try {
    await todoService.deleteTodo(id);
    todos.value = todos.value.filter(t => t.id !== id);
  } catch (error) {
    console.error('Error deleting todo:', error);
  }
}

onMounted(fetchTodos);
</script>

<template>
  <div class="relative min-h-screen flex flex-col p-6 md:p-12 overflow-hidden selection:bg-primary/30">
    <!-- Animated Background -->
    <div class="absolute inset-0 overflow-hidden pointer-events-none">
      <div class="absolute -top-24 -left-24 w-96 h-96 bg-primary/20 rounded-full blur-[100px] animate-blob"></div>
      <div class="absolute top-1/2 -right-24 w-80 h-80 bg-info/10 rounded-full blur-[80px] animate-blob [animation-delay:-5s]"></div>
      <div class="absolute -bottom-24 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-[120px] animate-blob [animation-delay:-10s]"></div>
    </div>

    <div class="relative z-10 max-w-6xl mx-auto w-full flex flex-col md:flex-row gap-12">
      <!-- Sidebar / Filters -->
      <TodoFilter 
        :projects="uniqueProjects"
        :active-project="activeProject"
        :active-priority="activePriority"
        :active-status="activeStatus"
        @set-project="p => activeProject = p"
        @set-priority="p => activePriority = p"
        @set-status="s => activeStatus = s"
      />

      <!-- Main Content -->
      <main class="flex-1 flex flex-col min-w-0">
        <header class="mb-10">
          <h1 class="text-4xl font-black bg-gradient-to-br from-white via-white to-white/40 bg-clip-text text-transparent mb-2">
            Tasks
          </h1>
          <p class="text-text-muted font-medium">
            Manage your daily flow and stay productive.
          </p>
        </header>

        <!-- New Task Form -->
        <div class="glass-card rounded-3xl p-6 mb-6 group focus-within:ring-2 focus-within:ring-primary/20 transition-all">
          <div class="flex flex-col gap-4">
            <div class="flex gap-4">
              <input 
                v-model="newTodoName" 
                @keyup.enter="handleAddTodo"
                placeholder="What needs to be done?" 
                type="text"
                class="flex-1 bg-transparent text-xl font-medium placeholder:text-text-dim outline-none"
              />
              <button 
                @click="handleAddTodo" 
                :disabled="isSubmitting || !newTodoName.trim()"
                class="btn-primary shrink-0 w-12 h-12 flex items-center justify-center !p-0"
              >
                <svg v-if="!isSubmitting" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                <div v-else class="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              </button>
            </div>
            
            <div class="flex flex-wrap gap-4 items-center border-t border-white/5 pt-4">
              <!-- Project Selector -->
              <input 
                v-model="newTodoProject"
                placeholder="Project (e.g. Work)"
                class="bg-white/5 border border-white/5 rounded-lg px-3 py-1.5 text-xs font-semibold focus:border-primary/50 outline-none w-32"
              />
              
              <!-- Priority Selector -->
              <select 
                v-model="newTodoPriority"
                class="bg-white/5 border border-white/5 rounded-lg px-3 py-1.5 text-xs font-semibold focus:border-primary/50 outline-none appearance-none cursor-pointer"
              >
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority</option>
              </select>

              <!-- Due Date -->
              <div class="relative">
                <input 
                  v-model="newTodoDueDate"
                  type="date"
                  class="bg-white/5 border border-white/5 rounded-lg px-3 py-1.5 text-xs font-semibold focus:border-primary/50 outline-none cursor-pointer dark:color-scheme-dark"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- Inline Filters -->
        <div class="flex items-center justify-between mb-8">
          <DateFilter 
            :active-filter="activeDateFilter" 
            @set-filter="f => activeDateFilter = f" 
          />
          <div class="text-xs font-bold text-text-dim uppercase tracking-widest">
            {{ filteredTodos.length }} Tasks showing
          </div>
        </div>

        <!-- Todo List -->
        <div class="flex flex-col gap-2 overflow-y-auto max-h-[60vh] pr-2 custom-scrollbar">
          <div v-if="loading" class="flex flex-col items-center justify-center py-20 text-text-muted">
            <div class="w-12 h-12 border-4 border-white/10 border-t-primary rounded-full animate-spin mb-4"></div>
            <p class="font-medium animate-pulse">Loading tasks...</p>
          </div>

          <template v-else>
            <transition-group name="todo-list">
              <TodoItem 
                v-for="todo in filteredTodos" 
                :key="todo.id"
                :todo="todo"
                @toggle="handleToggleTodo"
                @delete="handleDeleteTodo"
              />
            </transition-group>
            
            <div v-if="filteredTodos.length === 0" class="flex flex-col items-center justify-center py-20 text-center">
              <div class="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6">
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-text-dim"><polyline points="9 11 12 14 22 4"></polyline><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path></svg>
              </div>
              <h3 class="text-lg font-bold text-white mb-2">Clean slate!</h3>
              <p class="text-text-muted">No pending tasks found for this view.</p>
            </div>
          </template>
        </div>
      </main>
    </div>
  </div>
</template>

<style>
.todo-list-enter-active,
.todo-list-leave-active {
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.todo-list-enter-from,
.todo-list-leave-to {
  opacity: 0;
  transform: translateY(20px) scale(0.95);
}

.todo-list-move {
  transition: transform 0.4s ease;
}

/* Chrome, Safari, Edge, Opera */
input[type="date"]::-webkit-calendar-picker-indicator {
    filter: invert(1);
    opacity: 0.5;
    cursor: pointer;
}

input[type="date"]::-webkit-calendar-picker-indicator:hover {
    opacity: 0.8;
}

.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 10px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.1);
}

select option {
  background-color: #111827;
  color: white;
}
</style>
