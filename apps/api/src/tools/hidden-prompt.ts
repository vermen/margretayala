import { createInterface } from "node:readline";

export function promptHidden(question: string): Promise<string> {
  return new Promise((resolve) => {
    const readline = createInterface({
      input: process.stdin,
      output: process.stdout,
      terminal: true,
    });

    // readline escribe cada tecla con _writeToOutput; se descarta para no mostrarla.
    const internal = readline as unknown as {
      _writeToOutput?: (text: string) => void;
    };
    const original = internal._writeToOutput?.bind(readline);

    if (original) {
      internal._writeToOutput = (text: string) => {
        if (text.includes(question)) {
          original(text);
        }
      };
    }

    readline.question(question, (answer) => {
      if (original) {
        internal._writeToOutput = original;
      }
      readline.close();
      process.stdout.write("\n");
      resolve(answer);
    });
  });
}
