
import {
  Box,
  Button,
  Container,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Typography,
} from '@mui/material';
import UndoIcon from '@mui/icons-material/Undo';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import { CurrentGame } from './components/CurrentGame';
import { useGame } from './hooks/useGame';
import { Queue } from './components/Queue';
import { Players } from './components/Players';
import { theme } from './app/theme';

function App() {
  const {
    state,
    addPlayer,
    removePlayer,
    playerWon,
    updateMaxWins,
    canUndo,
    undoLastAction,
    reorderQueue,
    resetGame,
    canReset,
  } = useGame();

  return (
    <Container
      maxWidth="sm"
      sx={{
        py: { xs: 2, sm: 4 },
        px: { xs: 2, sm: 3 },
      }}
    >
      <Button
              variant="outlined"
              color="primary"
              onClick={undoLastAction}
              disabled={!canUndo}
              sx={{
                position: 'absolute',
                top: 16,
                left: 16,
              }}
            >{<UndoIcon />}</Button>
      <Stack spacing={2.5}>

        <Stack
          direction="row"
          spacing={1}
          sx={{
            alignItems: 'end',
            justifyContent: 'center',
          }}
        >
        <Typography
          variant="h3"
          align="center"
          sx={{ fontWeight: 700 }}
          color="text.primary"
        >
          Очередь
        </Typography>

          <Box
            component="img"
            src={`${import.meta.env.BASE_URL}icon.svg`}
            alt=""
            sx={{
              width: 50,
              height: 50,
            }}
          />
          </Stack>
        
        <CurrentGame
          players={state.players}
          currentPlayers={state.currentPlayers}
          maxWins={state.settings.maxWins}
          onPlayerWon={playerWon}
        />

        <Queue
          players={state.players}
          queue={state.queue}
          onReorder={reorderQueue}
        />

        <Players
          players={state.players}
          currentPlayers={state.currentPlayers}
          queue={state.queue}
          onAdd={addPlayer}
          onRemove={removePlayer}
        />

        <Paper elevation={0} sx={{ p: 2.5 }}>
          <Stack spacing={2}>
            <Typography variant="h6">
              Настройки игры
            </Typography>

            <FormControl fullWidth size="small">
              <InputLabel id="max-wins-label">
                Максимум побед подряд
              </InputLabel>

              <Select
                labelId="max-wins-label"
                value={state.settings.maxWins}
                label="Максимум побед подряд"
                onChange={event =>
                  updateMaxWins(Number(event.target.value))
                }
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(value => (
                  <MenuItem key={value} value={value}>
                    {value}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
             <Button
              variant="outlined"
              color="error"
              startIcon={<DeleteForeverIcon />}
              onClick={resetGame}
              disabled={!canReset}
            >
              Сбросить игру
            </Button>
          </Stack>
        </Paper>
      </Stack>
    </Container>
  );
};

export default App;
