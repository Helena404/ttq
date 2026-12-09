import { useState } from 'react';

import {
  Avatar,
  Button,
  Chip,
  IconButton,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Paper,
  Stack,
  Typography,
} from '@mui/material';

import EditNoteIcon from '@mui/icons-material/EditNote';
import DoneIcon from '@mui/icons-material/Done';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';

import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';

import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';

import { CSS } from '@dnd-kit/utilities';

import type { Player } from '../../features/game/types';

interface QueueProps {
  players: Player[];
  queue: string[];
  onReorder: (queue: string[]) => void;
}

interface SortablePlayerProps {
  player: Player;
  index: number;
  isEditing: boolean;
}

const SortablePlayer = ({
  player,
  index,
  isEditing,
}: SortablePlayerProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: player.id,
    disabled: !isEditing,
  });

  return (
    <ListItem
      ref={setNodeRef}
      disableGutters
      sx={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
        backgroundColor: isDragging ? 'action.hover' : 'transparent',
        borderRadius: 2,
      }}
    >
      <ListItemAvatar>
        <Avatar
          sx={{
            bgcolor: 'action.selected',
            color: 'text.secondary',
            width: 36,
            height: 36,
          }}
        >
          {index + 1}
        </Avatar>
      </ListItemAvatar>

      <ListItemText
        primary={player.name}
        secondary="Ожидает игры"
      />

      {isEditing && (
        <IconButton
          {...attributes}
          {...listeners}
          aria-label={`Переместить ${player.name}`}
          sx={{
            cursor: 'grab',
            touchAction: 'none',
            '&:active': {
              cursor: 'grabbing',
            },
          }}
        >
          <DragIndicatorIcon color="action" />
        </IconButton>
      )}
    </ListItem>
  );
};

export const Queue = ({
  players,
  queue,
  onReorder,
}: QueueProps) => {
  const [isEditing, setIsEditing] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 150,
        tolerance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const queuedPlayers = queue
    .map((id) => players.find((player) => player.id === id))
    .filter((player): player is Player => Boolean(player));

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    const oldIndex = queue.indexOf(String(active.id));
    const newIndex = queue.indexOf(String(over.id));

    if (oldIndex === -1 || newIndex === -1) return;

    const newQueue = arrayMove(queue, oldIndex, newIndex);

    onReorder(newQueue);
  };

  const handleEditToggle = () => {
    setIsEditing((prev) => !prev);
  };

  return (
    <Paper elevation={0} sx={{ p: 2.5 }}>
      <Stack spacing={1}>
        <Stack
          direction="row"
          
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
        >
          <Stack
            direction="row"
            spacing={2}
          >
            <Typography
              variant="h6"
              sx={{ fontWeight: 700 }}
              color="text.primary"
            >
              Очередь
            </Typography>

            <Chip
              label={`${queuedPlayers.length} чел.`}
              size="small"
            />
          </Stack>

          {queuedPlayers.length > 1 && (
            <Button
              size="medium"
              onClick={handleEditToggle}
              variant='outlined'
            >
              {
              isEditing
              ? <DoneIcon />
              : <EditNoteIcon />
              }
            </Button>
          )}
        </Stack>

        {queuedPlayers.length > 0 ? (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={queue}
              strategy={verticalListSortingStrategy}
            >
              <List disablePadding>
                {queuedPlayers.map((player, index) => (
                  <SortablePlayer
                    key={player.id}
                    player={player}
                    index={index}
                    isEditing={isEditing}
                  />
                ))}
              </List>
            </SortableContext>
          </DndContext>
        ) : (
          <Typography
            color="text.secondary"
            variant="body2"
            sx={{ py: 2 }}
          >
            Очередь пока пуста
          </Typography>
        )}
      </Stack>
    </Paper>
  );
};