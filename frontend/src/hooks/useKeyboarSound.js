const KeystrokeSounds = [
  new Audio("/sounds/keystroke1.mp3"),
  new Audio("/sounds/keystroke2.mp3"),
  new Audio("/sounds/keystroke3.mp3"),
  new Audio("/sounds/keystroke4.mp3"),
];

function useKeyboardSound() {
  const playRandomKeystrokeSound = () => {
    const randomSound = KeystrokeSounds(
      Math.floor(Math.random() * KeystrokeSounds.length),
    );

    randomSound.currentTime = 0;
    randomSound
      .play()
      .catch((error) => console.log("Failed to play audio", error));
  };

  return { playRandomKeystrokeSound };
}

export default useKeyboardSound;
