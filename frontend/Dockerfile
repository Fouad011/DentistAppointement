# Build stage
FROM node:22-alpine AS build
WORKDIR /app
ARG VITE_API_URL=http://192.168.1.123:4000
ENV VITE_API_URL=$VITE_API_URL
COPY package*.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

# Serve stage (Nginx)
FROM nginx:1.27-alpine
WORKDIR /usr/share/nginx/html
COPY --from=build /app/dist ./

# COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx","-g","daemon off;"]
