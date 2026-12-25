import { update } from '../src/data/update.ts'

try {
  console.log(JSON.stringify(await update('.cache/aislist.json', fetch)))
} catch (error) {
  console.error('AiSList update failed', error instanceof Error ? error.message.slice(0, 240) : 'unknown error')
  process.exitCode = 1
}
