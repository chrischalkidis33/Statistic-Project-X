# Χτίζεται από τη ΡΙΖΑ του project (το project χρησιμοποιεί npm workspaces)

# Στάδιο 1: build της React εφαρμογής
FROM node:22-slim AS build
WORKDIR /app

# Σκόπιμα ΧΩΡΙΣ package-lock.json: το δικό σου γράφτηκε σε Windows και
# δεν περιέχει το κομμάτι του Vite για Linux, οπότε το build θα αποτύγχανε.
COPY package.json ./
COPY backend/package.json backend/
COPY frontend/package.json frontend/
RUN npm install -w frontend

COPY frontend ./frontend
# Το API καλείται με σχετική διεύθυνση (/api), μέσω του nginx
ARG VITE_API_URL=/api
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build -w frontend

# Στάδιο 2: nginx σερβίρει τα έτοιμα αρχεία και προωθεί το /api στο backend
FROM nginx:alpine
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/frontend/dist /usr/share/nginx/html
EXPOSE 80
