import pc from 'picocolors';

export function renderBanner(version = '1.0.1'): void {
  const line = pc.dim('─'.repeat(58));
  console.log();
  console.log(pc.magenta('  ▲ ') + pc.bold(pc.cyan('aiscout')) + pc.dim(` v${version}`) + pc.dim('  •  The Windows AI Ecosystem Scout'));
  console.log(`  ${line}`);
}
