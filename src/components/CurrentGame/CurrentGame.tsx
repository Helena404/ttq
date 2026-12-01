import { Box, Button, Chip, Paper, Stack, Typography } from "@mui/material";

import type { Player } from "../../features/game/types";

interface CurrentGameProps {
  players: Player[];
  currentPlayers: string[];
  maxWins: number;
  onPlayerWon: (playerId: string) => void;
}

export const CurrentGame = ({
  players,
  currentPlayers,
  maxWins,
  onPlayerWon,
}: CurrentGameProps) => {
  const activePlayers = currentPlayers
    .map((id) => players.find((player) => player.id === id))
    .filter((player): player is Player => Boolean(player));

  const isGameReady = activePlayers.length === 2;

  return (
    <Paper elevation={0} sx={{ p: 2.5 }}>
      <Stack spacing={2}>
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
            color="text.secondary"
          >
            Текущая игра
          </Typography>

          <Chip
            label={isGameReady ? "Игра идёт" : "Ожидание"}
            color={isGameReady ? "success" : "default"}
            size="small"
          />
        </Stack>

        {isGameReady ? (
          <>
            <Typography variant="body2">Нажми на имя победителя</Typography>

            <Stack direction="row" spacing={2}>
              {activePlayers.map((player) => {
                const isNearLimit = player.wins >= maxWins - 1;

                return (
                  <Button
                    key={player.id}
                    variant="contained"
                    fullWidth
                    onClick={() => onPlayerWon(player.id)}
                    sx={{
                      minHeight: 120,
                      display: "flex",
                      flexDirection: "column",
                      gap: 1,
                      textTransform: "none",
                    }}
                  >
                    <Typography variant="h4">{player.name}</Typography>

                    <Typography variant="body2">
                      Побед: {player.wins} / {maxWins}
                    </Typography>

                    {isNearLimit && (
                      <Typography variant="caption">
                        Последняя победа!
                      </Typography>
                    )}
                  </Button>
                );
              })}
            </Stack>
          </>
        ) : (
          <Box
            sx={{
              py: 4,
              textAlign: "center",
            }}
          >
            <Typography color="text.secondary">
              {activePlayers.length === 0
                ? "Добавь участников, чтобы начать игру"
                : "Ожидаем второго участника"}
            </Typography>
          </Box>
        )}
      </Stack>
    </Paper>
  );
};
