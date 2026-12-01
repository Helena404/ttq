import {
  Avatar,
  Chip,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import type { Player } from "../../features/game/types";

interface QueueProps {
  players: Player[];
  queue: string[];
}

export const Queue = ({ players, queue }: QueueProps) => {
  const queuedPlayers = queue
    .map((id) => players.find((player) => player.id === id))
    .filter((player): player is Player => Boolean(player));

  return (
    <Paper elevation={0} sx={{ p: 2.5 }}>
      <Stack spacing={1}>
        <Stack
          direction="row"
          spacing={2}
          sx={{
            alignItems: "center",
          }}
        >
          <Typography
            variant="h6"
            align="center"
            sx={{ fontWeight: 700 }}
            color="text.primary"
          >
            Очередь
          </Typography>

          <Chip label={`${queuedPlayers.length} чел.`} size="small" />
        </Stack>

        {queuedPlayers.length > 0 ? (
          <List disablePadding>
            {queuedPlayers.map((player, index) => (
              <ListItem key={player.id} disableGutters>
                <ListItemAvatar>
                  <Avatar
                    sx={{
                      bgcolor: "action.selected",
                      color: "text.secondary",
                      width: 36,
                      height: 36,
                    }}
                  >
                    {index + 1}
                  </Avatar>
                </ListItemAvatar>

                <ListItemText primary={player.name} secondary="Ожидает игры" />
              </ListItem>
            ))}
          </List>
        ) : (
          <Typography color="text.secondary" variant="body2" sx={{ py: 2 }}>
            Очередь пока пуста
          </Typography>
        )}
      </Stack>
    </Paper>
  );
};
