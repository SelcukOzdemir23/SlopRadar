import { archive } from '../src/data/archive.ts'

try {
  console.log(JSON.stringify(await archive('.cache/archive', fetch)))
} catch (error) {
  console.error('Archive failed', error instanceof Error ? error.message.slice(0, 240) : 'unknown error')
  process.exitCode = 1
}
