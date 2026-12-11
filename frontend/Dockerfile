FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci || npm install
COPY . .
RUN npm run build || echo "Build fallback"
EXPOSE 3000
CMD ["npm", "start"]
