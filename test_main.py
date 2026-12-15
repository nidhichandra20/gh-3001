import io
import unittest
from contextlib import redirect_stdout
from unittest.mock import patch

import main


class TestHasWinner(unittest.TestCase):
    def test_player_wins_across_top_row(self) -> None:
        board = ["X", "X", "X", "4", "O", "6", "O", "8", "9"]
        self.assertTrue(main.has_winner(board, "X"))

    def test_player_wins_across_diagonal(self) -> None:
        board = ["X", "2", "O", "4", "X", "6", "7", "8", "X"]
        self.assertTrue(main.has_winner(board, "X"))

    def test_no_winner_for_empty_board(self) -> None:
        board = ["1", "2", "3", "4", "5", "6", "7", "8", "9"]
        self.assertFalse(main.has_winner(board, "X"))

    def test_opponent_does_not_count_as_player_win(self) -> None:
        board = ["O", "O", "O", "4", "X", "6", "X", "8", "9"]
        self.assertFalse(main.has_winner(board, "X"))


class TestPlayGame(unittest.TestCase):
    def test_computer_vs_computer_finishes_game(self) -> None:
        output = io.StringIO()

        with patch("main.random.choice", side_effect=lambda choices: choices[0]):
            with redirect_stdout(output):
                main.play_game(computer_vs_computer=True)

        result = output.getvalue()
        self.assertTrue(
            "wins!" in result or "It's a draw!" in result,
            result,
        )

    def test_human_game_reprompts_for_invalid_move(self) -> None:
        moves = ["abc", "10", "1", "2", "3", "4", "5", "6", "7", "8", "9"]
        output = io.StringIO()

        with patch("builtins.input", side_effect=moves):
            with patch("main.random.choice", side_effect=lambda choices: choices[0]):
                with redirect_stdout(output):
                    main.play_game()

        self.assertIn("Invalid move", output.getvalue())
        self.assertTrue(
            "wins!" in output.getvalue() or "It's a draw!" in output.getvalue()
        )


class TestComputerMove(unittest.TestCase):
    def test_computer_takes_a_winning_move(self) -> None:
        board = ["O", "O", "3", "X", "X", "6", "7", "8", "9"]
        self.assertEqual(main.computer_move(board, "O"), 2)

    def test_computer_blocks_an_opponent_win(self) -> None:
        board = ["X", "X", "3", "4", "O", "6", "7", "8", "9"]
        self.assertEqual(main.computer_move(board, "O"), 2)


if __name__ == "__main__":
    unittest.main()
