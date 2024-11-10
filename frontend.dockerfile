FROM --platform=linux/amd64 node:lts-slim as build
WORKDIR /app

COPY ./client /app

RUN npm install
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]