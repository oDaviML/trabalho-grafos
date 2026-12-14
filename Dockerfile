# Stage 1: Build React + Vite frontend
FROM node:22-alpine AS frontend-build
WORKDIR /src/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# Stage 2: Build .NET 8 backend (GraphCore + Api)
FROM mcr.microsoft.com/dotnet/sdk:8.0-alpine AS backend-build
WORKDIR /src
COPY backend/GraphCore/GraphCore.csproj backend/GraphCore/
COPY backend/Api/Api.csproj backend/Api/
RUN dotnet restore backend/Api/Api.csproj
COPY backend/GraphCore/ backend/GraphCore/
COPY backend/Api/ backend/Api/
RUN dotnet publish backend/Api/Api.csproj -c Release -o /app/publish --no-restore

# Stage 3: Lightweight runtime serving API + SPA static files + Solomon datasets
FROM mcr.microsoft.com/dotnet/aspnet:8.0-alpine AS final
WORKDIR /app
ENV ASPNETCORE_URLS=http://+:8080
ENV ASPNETCORE_ENVIRONMENT=Production
EXPOSE 8080

COPY --from=backend-build /app/publish ./
COPY --from=frontend-build /src/frontend/dist ./wwwroot
COPY backend/data ./data

ENTRYPOINT ["dotnet", "Api.dll"]
