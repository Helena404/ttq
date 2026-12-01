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

import {
  Add,
  DeleteOutlined,
} from '@mui/icons-material';

import type { Player } from '../../features/game/types';

interface PlayersProps {
  players: Player[];
  currentPlayers: string[];
  queue: string[];
  onAdd: (name: string) => void;
  onRemove: (playerId: string) => void;
}

export const Players = ({
  players,
  currentPlayers,
  queue,
  onAdd,
  onRemove,
}: PlayersProps) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [name, setName] = useState('');

  const handleClose = () => {
    setIsDialogOpen(false);
    setName('');
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedName = name.trim();

    if (!trimmedName) {
      return;
    }

    onAdd(trimmedName);
    handleClose();
  };

  const getPlayerStatus = (playerId: string) => {
    if (currentPlayers.includes(playerId)) {
      return {
        label: 'За столом',
        color: 'success' as const,
      };
    }

    if (queue.includes(playerId)) {
      return {
        label: 'В очереди',
        color: 'default' as const,
      };
    }

    return {
      label: 'Не участвует',
      color: 'default' as const,
    };
  };

  return (
    <>
      <Paper elevation={0} sx={{ p: 2.5 }}>
        <Stack spacing={2}>
          <Stack
            direction="row"
            spacing={4}
            sx={{
                alignItems: "center",
            }}
          >
            <Box>
              <Typography 
                variant="h6"
                align="center"
                sx={{ fontWeight: 700 }}
                color="text.secondary"
                >
                Участники
              </Typography>

              <Typography variant="body2" color="text.secondary">
                Всего: {players.length}
              </Typography>
            </Box>
          </Stack>

          {players.length > 0 ? (
            <List disablePadding>
              {players.map(player => {
                const status = getPlayerStatus(player.id);

                return (
                  <ListItem
                    key={player.id}
                    disableGutters
                    secondaryAction={
                      <IconButton
                        edge="end"
                        aria-label={`Удалить ${player.name}`}
                        onClick={() => onRemove(player.id)}
                      >
                        <DeleteOutlined />
                      </IconButton>
                    }
                  >
                    <ListItemAvatar>
                      <Avatar>
                        {player.name.charAt(0).toUpperCase()}
                      </Avatar>
                    </ListItemAvatar>

                    <ListItemText
                      primary={player.name}
                      secondary={
                        <Chip
                          label={status.label}
                          color={status.color}
                          size="small"
                          variant="outlined"
                          sx={{ mt: 0.5 }}
                        />
                      }
                    />
                  </ListItem>
                );
              })}
            </List>
          ) : (
            <Typography color="text.secondary" variant="body2">
              Пока нет участников
            </Typography>
          )}
          
            <Button
              variant="contained"
              color="secondary"
              onClick={() => setIsDialogOpen(true)}
              startIcon={<Add />}
            >
             Добавить
            </Button>
        </Stack>
      </Paper>

      <Dialog
        open={isDialogOpen}
        onClose={handleClose}
        fullWidth
        maxWidth="xs"
      >
        <Box component="form" onSubmit={handleSubmit}>
          <DialogTitle>Новый участник</DialogTitle>

          <DialogContent>
            <TextField
              autoFocus
              fullWidth
              label="Имя участника"
              value={name}
              onChange={event => setName(event.target.value)}
              margin="dense"
            />
          </DialogContent>

          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={handleClose} color="inherit">
              Отмена
            </Button>

            <Button
              type="submit"
              variant="contained"
              disabled={!name.trim()}
            >
              Добавить
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </>
  );
};