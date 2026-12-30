export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { startStatistics } = await import('./lib/statistics/runtime')
    await startStatistics()
  }
}
