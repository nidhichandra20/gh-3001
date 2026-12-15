import random


def print_board(board: list[str]) -> None:
    print()
    for row in range(0, 9, 3):
        print(" " + " | ".join(board[row:row + 3]))
        if row < 6:
            print("---+---+---")
    print()


def has_winner(board: list[str], player: str) -> bool:
    winning_lines = (
        (0, 1, 2), (3, 4, 5), (6, 7, 8),
        (0, 3, 6), (1, 4, 7), (2, 5, 8),
        (0, 4, 8), (2, 4, 6),
    )
    return any(all(board[index] == player for index in line) for line in winning_lines)


def computer_move(board: list[str], player: str) -> int:
    """Choose a winning move, a block, or a random available move."""
    opponent = "O" if player == "X" else "X"
    available = [index for index, value in enumerate(board) if value not in ("X", "O")]

    for index in available:
        board[index] = player
        if has_winner(board, player):
            board[index] = str(index + 1)
            return index
        board[index] = str(index + 1)

    for index in available:
        board[index] = opponent
        if has_winner(board, opponent):
            board[index] = str(index + 1)
            return index
        board[index] = str(index + 1)

    preferred = [index for index in (4, 0, 2, 6, 8) if index in available]
    return random.choice(preferred if preferred else available)


def play_game(computer_vs_computer: bool = False) -> None:
    board = [str(index) for index in range(1, 10)]
    player = "X"

    print("Tic-Tac-Toe")
    if computer_vs_computer:
        print("Computer vs Computer")
    else:
        print("Human vs Computer")

    for _ in range(9):
        print_board(board)

        if computer_vs_computer or player == "O":
            position = computer_move(board, player)
            print(f"Computer {player} chooses position {position + 1}.")
        else:
            while True:
                choice = input(f"Player {player}, enter your move: ").strip()
                if choice.isdigit():
                    position = int(choice) - 1
                    if 0 <= position <= 8 and board[position] not in ("X", "O"):
                        break
                print("Invalid move. Choose an empty position from 1 to 9.")

        board[position] = player

        if has_winner(board, player):
            print_board(board)
            if computer_vs_computer:
                print(f"Computer {player} wins!")
            else:
                print(f"{('Computer' if player == 'O' else 'Player')} {player} wins!")
            return

        player = "O" if player == "X" else "X"

    print_board(board)
    print("It's a draw!")


def main() -> None:
    while True:
        print("1. Human vs Computer")
        print("2. Computer vs Computer")
        mode = input("Choose game mode (1/2): ").strip()
        play_game(computer_vs_computer=(mode == "2"))

        if input("Play again? (y/n): ").strip().lower() not in ("y", "yes"):
            print("Thanks for playing!")
            break


if __name__ == "__main__":
    main()
