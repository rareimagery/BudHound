FROM node:20-alpine AS builder

ARG STORE_ENV=.env.green-valley

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

# Copy store-specific env file
COPY environments/${STORE_ENV} .env

RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
