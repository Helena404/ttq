
import { useState, type FormEvent } from 'react';

import {
  Avatar,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';


import UndoIcon from "@mui/icons-material/Undo";

import {
  Add,
  DeleteOutlined,
  Done,
  DragIndicator,
  EditNote,
} from '@mui/icons-material';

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
  currentPlayers: string[];
  onReorder: (playerIds: string[]) => void;
  onRename: (updates: { id: string; name: string }[]) => void;
  onAdd: (name: string) => void;
  onRemove: (playerId: string) => void;
  canUndo: boolean;
  undoLastAction: () => void;
}

interface SortablePlayerProps {
  player: Player;
  index: number;
  isEditing: boolean;
  isPlaying: boolean;
  name: string;
  onNameChange: (id: string, name: string) => void;
  onRemove: (playerId: string) => void;
}

const SortablePlayer = ({
  player,
  index,
  isEditing,
  isPlaying,
  name,
  onNameChange,
  onRemove,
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
        px: 1,
      }}
    >
      <ListItemAvatar>
        <Avatar
          sx={{
            bgcolor: isPlaying ? 'primary.main' : 'action.selected',
            color: isPlaying ? 'primary.contrastText' : 'text.secondary',
            width: 36,
            height: 36,
          }}
        >
          {index + 1}
        </Avatar>
      </ListItemAvatar>

      {isEditing ? (
        <TextField
          size="small"
          fullWidth
          value={name}
          onChange={(event) => onNameChange(player.id, event.target.value)}
          placeholder="Имя игрока"
        />
      ) : (
        <ListItemText
          primary={player.name}
          secondary={isPlaying ? 'За столом' : 'Ожидает игры'}
        />
      )}

      {isEditing && (
        <>
          <IconButton
            {...attributes}
            {...listeners}
            aria-label={`Переместить ${player.name}`}
            sx={{
              ml: 0.5,
              cursor: 'grab',
              touchAction: 'none',
              '&:active': {
                cursor: 'grabbing',
              },
            }}
          >
            <DragIndicator color="action" />
          </IconButton>

          <IconButton
            color="error"
            aria-label={`Удалить ${player.name}`}
            onClick={() => onRemove(player.id)}
          >
            <DeleteOutlined />
          </IconButton>
        </>
      )}
    </ListItem>
  );
};

export const Queue = ({
  players,
  queue,
  currentPlayers,
  onReorder,
  onRename,
  onAdd,
  onRemove,
  canUndo,
  undoLastAction,
}: QueueProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [draftNames, setDraftNames] = useState<Record<string, string>>({});
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newPlayerName, setNewPlayerName] = useState('');

  // Общий порядок: сначала игроки за столом, затем ожидающие.
  // Дополнительно добавляем игроков, если по какой-то причине их нет
  // ни в currentPlayers, ни в queue.
  const orderedIds = [
    ...currentPlayers,
    ...queue,
    ...players
      .map((player) => player.id)
      .filter((id) => !currentPlayers.includes(id) && !queue.includes(id)),
  ];

  const orderedPlayers = orderedIds
    .map((id) => players.find((player) => player.id === id))
    .filter((player): player is Player => Boolean(player));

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

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    const oldIndex = orderedIds.indexOf(String(active.id));
    const newIndex = orderedIds.indexOf(String(over.id));

    if (oldIndex === -1 || newIndex === -1) return;

    onReorder(arrayMove(orderedIds, oldIndex, newIndex));
  };

  const handleEditToggle = () => {
    if (isEditing) {
      const updates = orderedPlayers
        .map((player) => ({
          id: player.id,
          name: (draftNames[player.id] ?? player.name).trim(),
        }))
        .filter(
          ({ id, name }) =>
            name !== players.find((player) => player.id === id)?.name,
        );

      if (updates.length > 0) {
        onRename(updates);
      }

      setIsEditing(false);
      setDraftNames({});
      return;
    }

    setDraftNames(
      Object.fromEntries(
        players.map((player) => [player.id, player.name]),
      ),
    );

    setIsEditing(true);
  };

  const handleNameChange = (id: string, name: string) => {
    setDraftNames((prev) => ({
      ...prev,
      [id]: name,
    }));
  };

  const handleAddClose = () => {
    setIsDialogOpen(false);
    setNewPlayerName('');
  };

  const handleAddSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedName = newPlayerName.trim();

    if (!trimmedName) return;

    onAdd(trimmedName);
    handleAddClose();
  };

  const hasEmptyName = orderedPlayers.some(
    (player) => !(draftNames[player.id] ?? player.name).trim(),
  );

  return (
    <>
      <Paper elevation={0} sx={{ p: 2.5 }}>
        <Stack spacing={1.5}>
          <Stack
            direction="row"
                        sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Stack direction="row" spacing={2}>
              <Typography
                variant="h6"
                sx={{ fontWeight: 700 }}
                color="text.primary"
              >
                Участники
              </Typography>

              <Chip
                label={`${orderedPlayers.length} чел.`}
                size="small"
              />
            </Stack>
             <Stack direction="row" spacing={1}>
  <Button
    size="small"
    onClick={undoLastAction}
    disabled={!canUndo}
    variant="outlined"
    color="primary"
    startIcon={<UndoIcon />}
    sx={{
      minWidth: 0,
      px: 1.5,
      whiteSpace: 'nowrap',
    }}
  >
    Отменить
  </Button>

  {orderedPlayers.length > 0 && (
    <Button
      size="small"
      onClick={handleEditToggle}
      variant={'contained'}
      color={isEditing ? 'success' : 'primary'}
      startIcon={isEditing ? <Done /> : <EditNote />}
      disabled={isEditing && hasEmptyName}
      sx={{
        minWidth: 0,
        px: 1.5,
        whiteSpace: 'nowrap',
      }}
    >
      {isEditing ? 'Готово' : 'Изменить'}
    </Button>
  )}
</Stack>
          </Stack>

          {isEditing && (
            <Typography variant="caption" color="text.secondary">
              Можно менять имена, порядок игроков и удалять участников.
            </Typography>
          )}

          {orderedPlayers.length > 0 ? (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={orderedIds}
                strategy={verticalListSortingStrategy}
              >
                <List disablePadding>
                  {orderedPlayers.map((player, index) => (
                    <SortablePlayer
                      key={player.id}
                      player={player}
                      index={index}
                      isEditing={isEditing}
                      isPlaying={currentPlayers.includes(player.id)}
                      name={draftNames[player.id] ?? player.name}
                      onNameChange={handleNameChange}
                      onRemove={onRemove}
                    />
                  ))}
                </List>
              </SortableContext>
            </DndContext>
          ) : (
            <Typography color="text.secondary" variant="body2" sx={{ py: 1 }}>
              Пока нет участников. Добавь первого игрока!
            </Typography>
          )}

          <Button
            variant="contained"
            color="secondary"
            onClick={() => setIsDialogOpen(true)}
            startIcon={<Add />}
            fullWidth
          >
            Добавить участника
          </Button>
        </Stack>
      </Paper>

      <Dialog
        open={isDialogOpen}
        onClose={handleAddClose}
        fullWidth
        maxWidth="xs"
      >
        <Box component="form" onSubmit={handleAddSubmit}>
          <DialogTitle>Новый участник</DialogTitle>

          <DialogContent>
            <TextField
              autoFocus
              fullWidth
              label="Имя участника"
              value={newPlayerName}
              onChange={(event) => setNewPlayerName(event.target.value)}
              margin="dense"
            />
          </DialogContent>

          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={handleAddClose} color="inherit">
              Отмена
            </Button>

            <Button
              type="submit"
              variant="contained"
              disabled={!newPlayerName.trim()}
            >
              Добавить
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </>
  );
};
