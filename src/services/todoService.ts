import { supabase } from '../utils/supabase';

export type Priority = 'low' | 'medium' | 'high';

export interface Todo {
  id: string;
  name: string;
  is_completed: boolean;
  project: string;
  priority: Priority;
  due_date: string | null;
  created_at: string;
}

export const todoService = {
  async getTodos() {
    const { data, error } = await supabase
      .from('todos')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data as Todo[];
  },

  async addTodo(todo: Partial<Todo>) {
    const { data, error } = await supabase
      .from('todos')
      .insert([
        {
          name: todo.name,
          is_completed: false,
          project: todo.project || 'General',
          priority: todo.priority || 'medium',
          due_date: todo.due_date || null,
        }
      ])
      .select();

    if (error) throw error;
    return data[0] as Todo;
  },

  async updateTodo(id: string, updates: Partial<Todo>) {
    const { data, error } = await supabase
      .from('todos')
      .update(updates)
      .eq('id', id)
      .select();

    if (error) throw error;
    return data[0] as Todo;
  },

  async deleteTodo(id: string) {
    const { error } = await supabase
      .from('todos')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }
};
