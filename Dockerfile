# Razvojno okolje za Stress: Node.js 24 + Java 21 (za Firebase emulatorje)

# 1) Java 21 vzamemo iz uradne slike Eclipse Temurin
FROM eclipse-temurin:21-jre AS java

# 2) Glavna slika z Node.js 24
FROM node:24-bookworm-slim

ENV JAVA_HOME=/opt/java/openjdk
ENV PATH="${JAVA_HOME}/bin:${PATH}"
COPY --from=java /opt/java/openjdk /opt/java/openjdk

WORKDIR /app

# Najprej samo package*.json -> odvisnosti se ponovno namestijo le, ko se spremenijo
COPY package.json package-lock.json ./
RUN npm ci

# Vnaprej prenesemo Firestore emulator in Emulator UI, da se ne prenašata ob vsakem zagonu
RUN npx firebase setup:emulators:firestore && npx firebase setup:emulators:ui

# Zagonska skripta (izven /app, da je bind mount ne prekrije; odstranimo morebitne CRLF)
COPY docker/start.sh /usr/local/bin/start-dev.sh
RUN sed -i 's/\r$//' /usr/local/bin/start-dev.sh && chmod +x /usr/local/bin/start-dev.sh

COPY . .

# 5173 Vite | 4000 Emulator UI | 9099 Auth | 8080 Firestore | 4400 hub | 4500 logging | 9150 Firestore WS
EXPOSE 5173 4000 9099 8080 4400 4500 9150

CMD ["start-dev.sh"]
