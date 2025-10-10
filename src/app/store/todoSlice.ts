"use client";

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { Todo } from '../types/todo';

interface TodoState {
	todos: Todo[];
}

const initialState: TodoState = {
	todos: [],
};

const todoSlice = createSlice({
	name: 'todos',
	initialState,
	reducers: {
		addTodo(state, action: PayloadAction<Todo>) {
			state.todos.push(action.payload);
		},
		toggleTodo(state, action: PayloadAction<string>) {
			const todo = state.todos.find(t => t.id === action.payload);
			if (todo) todo.completed = !todo.completed;
		},
        removeTodo(state, action: PayloadAction<string>) {
            state.todos = state.todos.filter(t => t.id !== action.payload);
        },
        editTodo(state, action: PayloadAction<{ id: string; updates: Partial<Todo> }>) {
            const todo = state.todos.find(t => t.id === action.payload.id);
            if (todo) Object.assign(todo, action.payload.updates);
        },
        clearCompleted(state) {
            state.todos = state.todos.filter(t => !t.completed);
        },
	},
});

export const { addTodo, toggleTodo, removeTodo, editTodo, clearCompleted } = todoSlice.actions;
export default todoSlice.reducer;
