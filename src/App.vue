
<script setup>
import { supabase } from './utils/supabase'
import { ref, onMounted } from 'vue';

const todos = ref([])
const newTodoName = ref('')
const loading = ref(false)
const isSubmitting = ref(false)

async function getTodos() {
  loading.value = true
  const { data, error } = await supabase
    .from('todos')
    .select('*')
    .order('created_at', { ascending: false })
  
  if (error) {
    console.error('Error fetching todos:', error)
  } else {
    todos.value = data || []
  }
  loading.value = false
}

async function addTodo() {
  if (!newTodoName.value.trim() || isSubmitting.value) return
  
  isSubmitting.value = true
  const { data, error } = await supabase
    .from('todos')
    .insert([{ name: newTodoName.value.trim(), is_completed: false }])
    .select()

  if (error) {
    console.error('Error adding todo:', error)
  } else {
    todos.value = [data[0], ...todos.value]
    newTodoName.value = ''
  }
  isSubmitting.value = false
}

async function toggleTodo(todo) {
  const { error } = await supabase
    .from('todos')
    .update({ is_completed: !todo.is_completed })
    .eq('id', todo.id)

  if (error) {
    console.error('Error updating todo:', error)
  } else {
    todo.is_completed = !todo.is_completed
  }
}

async function deleteTodo(id) {
  const { error } = await supabase
    .from('todos')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting todo:', error)
  } else {
    todos.value = todos.value.filter(t => t.id !== id)
  }
}

onMounted(() => {
  getTodos();
})
</script>

<template>
  <div class="relative min-h-screen flex items-center justify-center p-5 overflow-hidden">
    <!-- Background Blobs -->
    <div class="absolute inset-0 overflow-hidden pointer-events-none">
      <div class="absolute -top-[100px] -left-[100px] w-[400px] h-[400px] bg-indigo-600 rounded-full blur-[80px] opacity-40 animate-blob"></div>
      <div class="absolute -bottom-[150px] -right-[150px] w-[500px] h-[500px] bg-primary rounded-full blur-[80px] opacity-40 animate-blob [animation-delay:-5s]"></div>
      <div class="absolute top-[20%] right-[10%] w-[300px] h-[300px] bg-pink-500 rounded-full blur-[80px] opacity-40 animate-blob [animation-delay:-10s]"></div>
    </div>

    <!-- Todo Card -->
    <div class="relative z-10 w-full max-w-lg bg-card-bg backdrop-blur-2xl border border-white/10 rounded-3xl p-8 shadow-2xl flex flex-col max-h-[80vh]">
      <header class="mb-6">
        <h1 class="text-3xl font-extrabold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent mb-1">
          My Tasks
        </h1>
        <p class="text-text-dim text-sm">{{ todos.filter(t => !t.is_completed).length }} pending items</p>
      </header>

      <!-- Input Group -->
      <div class="flex gap-3 mb-6">
        <input 
          v-model="newTodoName" 
          @keyup.enter="addTodo"
          placeholder="Add a new task..." 
          type="text"
          class="flex-1 bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-slate-500 outline-none focus:border-primary focus:ring-4 focus:ring-primary-glow transition-all"
        />
        <button 
          @click="addTodo" 
          :disabled="isSubmitting || !newTodoName.trim()"
          class="bg-primary hover:-translate-y-0.5 hover:shadow-[0_4px_12px_var(--color-primary-glow)] disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl w-12 h-12 flex items-center justify-center transition-all flex-shrink-0"
        >
          <svg v-if="!isSubmitting" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          <div v-else class="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
        </button>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="flex flex-col items-center justify-center py-10 text-text-dim">
        <div class="w-10 h-10 border-3 border-white/30 border-t-white rounded-full animate-spin mb-4"></div>
        <p>Fetching your tasks...</p>
      </div>

      <!-- Todo List -->
      <ul v-else class="todo-list overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
        <transition-group name="list">
          <li 
            v-for="todo in todos" 
            :key="todo.id" 
            :class="[
              'group flex items-center justify-between p-4 bg-white/[0.03] border border-transparent rounded-2xl mb-2.5 transition-all duration-300 hover:bg-white/[0.06] hover:border-white/10 hover:translate-x-1',
              { 'opacity-60': todo.is_completed }
            ]"
          >
            <div class="flex items-center gap-3 cursor-pointer flex-1" @click="toggleTodo(todo)">
              <div 
                class="w-[22px] h-[22px] rounded-md border-2 border-white/20 flex items-center justify-center transition-all"
                :class="{ 'bg-primary border-primary': todo.is_completed }"
              >
                <svg v-if="todo.is_completed" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
              </div>
              <span :class="['transition-all', { 'line-through text-text-dim': todo.is_completed }]">{{ todo.name }}</span>
            </div>
            
            <button 
              @click.stop="deleteTodo(todo.id)"
              class="w-8 h-8 flex items-center justify-center text-text-dim hover:text-danger hover:bg-danger/10 rounded-lg transition-all"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
            </button>
          </li>
        </transition-group>
        
        <li v-if="todos.length === 0 && !loading" class="flex flex-col items-center justify-center py-10 text-text-dim text-center">
          No tasks found. Start by adding one!
        </li>
      </ul>
    </div>
  </div>
</template>

<style>
.list-enter-active,
.list-leave-active {
  transition: all 0.4s ease;
}

.list-enter-from,
.list-leave-to {
  opacity: 0;
  transform: translateX(-30px);
}

/* Custom Scrollbar */
.todo-list::-webkit-scrollbar {
  width: 5px;
}
.todo-list::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 10px;
}
</style>
