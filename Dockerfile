# Base image
FROM node:20-slim

# Create app directory
WORKDIR /usr/src/app

# Install app dependencies
# A wildcard is used to ensure both package.json AND package-lock.json are copied
COPY package*.json ./

# Install only production dependencies
RUN npm install --only=production

# Bundle app source
COPY . .

# Expose port (default 3001 as configured in .env)
EXPOSE 3001

# Start the application
CMD [ "node", "server.js" ]
