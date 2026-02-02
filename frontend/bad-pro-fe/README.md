# The BadPro Project

## Prepare environment

### Requirements

- node >= 20.19

### Setup environment

- Install dependencies

```bash
# If you using npm
npm install

# If you using yarn
yarn install
```

- Install dependencies

```bash
# If you using npm
npm install

# If you using yarn
yarn install
```

- Setup `.env` file

```bash
cp .env.example .env

# And update the environment variables as needed
```

### Run project

- Using Docker: If you use Docker then you don't need to do the `Setup environment` above.

```bash
# Build image
docker build -t badpro-fe .

# Run image
docker run -d --name badpro-fe -p 3000:80 badpro-fe
```

- Using npm or yarn

```bash
# If you using npm
npm run dev

# If you using yarn
yarn run dev
```
