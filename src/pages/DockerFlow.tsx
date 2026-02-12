import { useEffect, useMemo, useCallback } from 'react';
import { useAtom, useSetAtom, useAtomValue } from 'jotai';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Node,
  Edge,
  useNodesState,
  useEdgesState,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { RefreshCw, Loader2 } from 'lucide-react';
import { Button } from '../components/ui/button';
import { ContainerNode } from '../components/ContainerNode';
import { CreateContainerDialog } from '../components/CreateContainerDialog';
import {
  containersAtom,
  loadingAtom,
  errorAtom,
  refreshContainersAtom,
  startContainerAtom,
  stopContainerAtom,
  deleteContainerAtom,
} from '../stores/dockerStore';
import { toast } from 'sonner';
import { ContainerNodeData } from '../types/docker';

const nodeTypes = {
  container: ContainerNode,
};

export default function DockerFlow() {
  const containers = useAtomValue(containersAtom);
  const loading = useAtomValue(loadingAtom);
  const error = useAtomValue(errorAtom);
  const refreshContainers = useSetAtom(refreshContainersAtom);
  const startContainer = useSetAtom(startContainerAtom);
  const stopContainer = useSetAtom(stopContainerAtom);
  const deleteContainer = useSetAtom(deleteContainerAtom);

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  // Load containers on mount
  useEffect(() => {
    refreshContainers();
  }, [refreshContainers]);

  // Show error toast
  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  // Handle container actions
  const handleStart = useCallback(
    async (id: string) => {
      try {
        await startContainer(id);
        toast.success('Container started');
      } catch (error) {
        toast.error(`Failed to start container: ${error}`);
      }
    },
    [startContainer]
  );

  const handleStop = useCallback(
    async (id: string) => {
      try {
        await stopContainer(id);
        toast.success('Container stopped');
      } catch (error) {
        toast.error(`Failed to stop container: ${error}`);
      }
    },
    [stopContainer]
  );

  const handleDelete = useCallback(
    async (id: string) => {
      try {
        await deleteContainer(id);
        toast.success('Container deleted');
      } catch (error) {
        toast.error(`Failed to delete container: ${error}`);
      }
    },
    [deleteContainer]
  );

  // Convert containers to ReactFlow nodes
  useEffect(() => {
    const newNodes: Node<ContainerNodeData>[] = containers.map((container, index) => {
      const col = index % 3;
      const row = Math.floor(index / 3);

      return {
        id: container.id,
        type: 'container',
        position: {
          x: col * 350 + 50,
          y: row * 200 + 50,
        },
        data: {
          container,
          onStart: handleStart,
          onStop: handleStop,
          onDelete: handleDelete,
        },
      };
    });

    setNodes(newNodes);
  }, [containers, handleStart, handleStop, handleDelete, setNodes]);

  return (
    <div className="w-full h-screen flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div>
          <h1 className="text-2xl font-bold">Docker Containers</h1>
          <p className="text-sm text-muted-foreground">
            {containers.length} container{containers.length !== 1 ? 's' : ''}
          </p>
        </div>
        
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="lg"
            onClick={() => refreshContainers()}
            disabled={loading}
          >
            {loading ? (
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
            ) : (
              <RefreshCw className="w-5 h-5 mr-2" />
            )}
            Refresh
          </Button>
          <CreateContainerDialog />
        </div>
      </div>

      {/* ReactFlow Canvas */}
      <div className="flex-1">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          fitView
          minZoom={0.2}
          maxZoom={1.5}
        >
          <Background />
          <Controls />
          <MiniMap />
        </ReactFlow>
      </div>
    </div>
  );
}
