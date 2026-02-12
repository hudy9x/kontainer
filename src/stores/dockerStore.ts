import { atom } from 'jotai';
import { invoke } from '@tauri-apps/api/core';
import { ContainerInfo } from '../types/docker';

// Base atoms
export const containersAtom = atom<ContainerInfo[]>([]);
export const loadingAtom = atom<boolean>(false);
export const errorAtom = atom<string | null>(null);

// Refresh containers atom
export const refreshContainersAtom = atom(
  null,
  async (get, set) => {
    set(loadingAtom, true);
    set(errorAtom, null);

    try {
      const containers = await invoke<ContainerInfo[]>('list_containers');
      set(containersAtom, containers);
    } catch (error) {
      set(errorAtom, error as string);
      console.error('Failed to fetch containers:', error);
    } finally {
      set(loadingAtom, false);
    }
  }
);

// Create container atom
export const createContainerAtom = atom(
  null,
  async (get, set, { name, image }: { name: string; image: string }) => {
    set(loadingAtom, true);
    set(errorAtom, null);

    try {
      await invoke('create_container', { name, image });
      // Refresh the list after creating
      await set(refreshContainersAtom);
    } catch (error) {
      set(errorAtom, error as string);
      throw error;
    } finally {
      set(loadingAtom, false);
    }
  }
);

// Delete container atom
export const deleteContainerAtom = atom(
  null,
  async (get, set, id: string) => {
    set(loadingAtom, true);
    set(errorAtom, null);

    try {
      await invoke('delete_container', { id });
      // Refresh the list after deleting
      await set(refreshContainersAtom);
    } catch (error) {
      set(errorAtom, error as string);
      throw error;
    } finally {
      set(loadingAtom, false);
    }
  }
);

// Start container atom
export const startContainerAtom = atom(
  null,
  async (get, set, id: string) => {
    set(loadingAtom, true);
    set(errorAtom, null);

    try {
      await invoke('start_container', { id });
      // Refresh the list after starting
      await set(refreshContainersAtom);
    } catch (error) {
      set(errorAtom, error as string);
      throw error;
    } finally {
      set(loadingAtom, false);
    }
  }
);

// Stop container atom
export const stopContainerAtom = atom(
  null,
  async (get, set, id: string) => {
    set(loadingAtom, true);
    set(errorAtom, null);

    try {
      await invoke('stop_container', { id });
      // Refresh the list after stopping
      await set(refreshContainersAtom);
    } catch (error) {
      set(errorAtom, error as string);
      throw error;
    } finally {
      set(loadingAtom, false);
    }
  }
);
