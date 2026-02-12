import { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { Play, Square, Trash2 } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from './ui/tooltip';
import { ContainerNodeData } from '../types/docker';

const getStatusColor = (state: string): string => {
  const stateLower = state.toLowerCase();
  if (stateLower === 'running') return 'bg-green-500';
  if (stateLower === 'exited' || stateLower === 'stopped') return 'bg-gray-500';
  if (stateLower === 'created') return 'bg-blue-500';
  return 'bg-red-500';
};

const getStatusVariant = (state: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const stateLower = state.toLowerCase();
  if (stateLower === 'running') return 'default';
  if (stateLower === 'exited' || stateLower === 'stopped') return 'secondary';
  return 'outline';
};

export const ContainerNode = memo(({ data }: NodeProps<ContainerNodeData>) => {
  const { container, onStart, onStop, onDelete } = data;
  const isRunning = container.state.toLowerCase() === 'running';

  return (
    <div className="bg-background border-2 border-border rounded-lg shadow-lg min-w-[280px] p-4">
      <Handle type="target" position={Position.Top} className="w-3 h-3" />

      <div className="space-y-3">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-sm truncate">{container.name}</h3>
            <p className="text-xs text-muted-foreground truncate">{container.image}</p>
          </div>
          <Badge variant={getStatusVariant(container.state)} className="shrink-0">
            <div className={`w-2 h-2 rounded-full ${getStatusColor(container.state)} mr-1.5`} />
            {container.state}
          </Badge>
        </div>

        {/* Status */}
        <div className="text-xs text-muted-foreground">
          {container.status}
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <TooltipProvider>
            {!isRunning ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1"
                    onClick={() => onStart(container.id)}
                  >
                    <Play className="w-4 h-4 mr-1" />
                    Start
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Start container</TooltipContent>
              </Tooltip>
            ) : (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1"
                    onClick={() => onStop(container.id)}
                  >
                    <Square className="w-4 h-4 mr-1" />
                    Stop
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Stop container</TooltipContent>
              </Tooltip>
            )}

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => onDelete(container.id)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Delete container</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>

      <Handle type="source" position={Position.Bottom} className="w-3 h-3" />
    </div>
  );
});

ContainerNode.displayName = 'ContainerNode';
