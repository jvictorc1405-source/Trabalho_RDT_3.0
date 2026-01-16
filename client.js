import dgram from "dgram";
import inquirer from "inquirer";
import { checksum } from "./checksum.js";
import { applyChannel } from "./channel.js";

process.on("SIGINT", () => {
  console.log("\n[CLIENT] Cancelado. Voltando ao menu.");
  escolherModo();
});

const client = dgram.createSocket("udp4");
const HOST = "127.0.0.1";
const PORT = 5000;

let seq = 0;
let waiting = false;
let timer = null;
let lastData = "";
let MODE = 1;

const startTimer = () => {
  stopTimer();
  timer = setTimeout(() => {
    console.log("[CLIENT] TIMEOUT → retransmitindo...");
    send(lastData);
  }, 3000);
};

const stopTimer = () => timer && clearTimeout(timer);

const send = (text) => {
  waiting = true;
  lastData = text;

  const buf = Buffer.from(text);
  const ck = checksum(buf);
  let packet = `${text}|${seq}|${ck}`;

  const doSend = (pkt) => {
    client.send(pkt, PORT, HOST);
    console.log("\n[CLIENT] --- PACOTE ENVIADO ---");
    console.log(`[CLIENT] Conteúdo: ${text}`);
    console.log(`[CLIENT] Seq: ${seq}`);
    console.log(`[CLIENT] Checksum: ${ck}`);
    startTimer();
  };

  applyChannel(packet, MODE, doSend);
};

client.on("message", (msg) => {
  const ack = msg.toString().split("|");

  console.log("\n[CLIENT] --- ACK RECEBIDO ---");
  console.log(`[CLIENT] Dados: ${msg}`);

  if (ack[0] === "ACK" && Number(ack[1]) === seq) {
    stopTimer();
    waiting = false;
    seq = 1 - seq;
    console.log("[CLIENT] ACK válido. Próximo pacote liberado.");
  } else {
    console.log("[CLIENT] ACK inválido/inesperado.");
  }

  solicitarMensagem();
});

async function escolherModo() {
  try {
    const ans = await inquirer.prompt([
      {
        type: "list",
        name: "modo",
        message: "Selecione o modo do canal:",
        choices: [
          { name: "Normal", value: 1 },
          { name: "Corromper Pacote", value: 2 },
          { name: "Atrasar Pacote", value: 3 },
          { name: "Perder Pacote", value: 4 },
          { name: "Sair", value: 5 }
        ],
      },
    ]);

    if (ans.modo === 5) {
      console.log("\n[CLIENT] Encerrando…");
      process.exit(0);
    }

    MODE = ans.modo;
    console.log("[CLIENT] Modo selecionado:", MODE);
    solicitarMensagem();

  } catch {
    console.log("[CLIENT] Entrada cancelada. Voltando ao menu.");
    escolherModo();
  }
}

async function solicitarMensagem() {
  if (waiting) {
    console.log("[CLIENT] Aguardando ACK — não pode enviar agora.");
    return;
  }

  try {
    const ans = await inquirer.prompt([
      {
        type: "input",
        name: "msg",
        message: "Digite mensagem (Enter vazio = menu):",
      },
    ]);

    if (!ans.msg.trim()) return escolherModo();
    send(ans.msg);

  } catch {
    console.log("[CLIENT] Entrada cancelada. Menu.");
    escolherModo();
  }
}

escolherModo();
