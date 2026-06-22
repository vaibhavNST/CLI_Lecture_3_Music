const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const songsDir = path.join(process.cwd(), 'songs');
const songs = fs.readdirSync(songsDir).filter(f => f.endsWith('.mp3'));

let cursor = 0,
    currentIndex = 0;
let player = null;
let paused = false;

function playSong(index) {
    if (player) player.kill('SIGKILL');

    currentIndex = index;
    player = spawn(
        'afplay',
        [path.join(songsDir, songs[index])],
        { stdio: 'inherit' }
    );

    paused = false;
}

process.stdin.setRawMode(true);
process.stdin.resume();

process.stdin.on('data', (key) => {
    if (key[0] === 3) {
        process.kill(process.pid, 'SIGINT');
        return;
    }

    // checking arrow keys
    if (key[0] === 27 && key[1] === 91) {
        if (key[2] === 65 && cursor > 0) {
            cursor--;
        }

        if (key[2] === 66 && cursor < songs.length - 1) {
            cursor++;
        }
    }

    if (key[0] === 13) {
        playSong(cursor);
        return;
    }

    if (key.toString() === 'p') {
        if (paused && player) {
            // play
            player.kill('SIGCONT');
            paused = false;
        } else if (!paused && player) {
            // pause
            paused = true;
            player.kill('SIGSTOP');
        }
        return;
    }

    if (key.toString() === 'n') {
        playSong((currentIndex + 1) % songs.length);
        return;
    }

    if (key.toString() === 'b') {
        playSong((currentIndex - 1 + songs.length) % songs.length);
    }
});

process.on('SIGINT', () => {
    if (player) player.kill ('SIGKILL');

    process.stdin.setRawMode(false);
    process.exit(0);
})


console.log('We will be playing the first song present in the songs directory, No menu right now');