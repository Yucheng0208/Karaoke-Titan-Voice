# KTV in a browser. See the README for how to run it.
FROM node:24-bookworm AS build
WORKDIR /app
# Without the parts for graphics cards, 370 MB.
ENV ONNXRUNTIME_NODE_INSTALL=skip
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && rm -rf node_modules/onnxruntime-node/bin/napi-v6/darwin node_modules/onnxruntime-node/bin/napi-v6/win32
COPY scripts scripts
RUN npm run models

FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production KTV_DATA=/data
COPY --from=build /app/node_modules node_modules
COPY --from=build /app/models models
COPY package.json ./
COPY LICENSE ./
COPY licenses licenses
COPY src src
RUN mkdir -p /data/KTV /data/state && chown -R node:node /data
USER node
VOLUME /data/state
EXPOSE 8080 8081 8686 8687
CMD ["node", "src/web/server.js"]
