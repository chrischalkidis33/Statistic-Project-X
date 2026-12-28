# Χτίζεται από τη ΡΙΖΑ του project (το project χρησιμοποιεί npm workspaces)
FROM node:22-slim

ENV NODE_ENV=production
WORKDIR /app

# Πρώτα οι εξαρτήσεις (ώστε το Docker να τις κρατά σε cache)
COPY package.json package-lock.json ./
COPY backend/package.json backend/
COPY frontend/package.json frontend/
RUN npm ci --omit=dev -w backend

# Μετά ο κώδικας του backend
COPY backend ./backend
WORKDIR /app/backend

# Ο φάκελος uploads πρέπει να γράφεται από τον χρήστη "node"
RUN mkdir -p uploads && chown -R node:node uploads
USER node

EXPOSE 5000
CMD ["node", "server.js"]
