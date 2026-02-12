export interface ContainerInfo {
  id: string;
  name: string;
  image: string;
  status: string;
  state: string;
  created: number;
}

export type ContainerStatus = 'running' | 'stopped' | 'created' | 'exited' | 'error';

export interface ContainerNodeData extends Record<string, unknown> {
  container: ContainerInfo;
  onStart: (id: string) => void;
  onStop: (id: string) => void;
  onDelete: (id: string) => void;
}
