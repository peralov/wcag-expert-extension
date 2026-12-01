import { defineConfig, type PluginOption } from 'vite';
import vue from '@vitejs/plugin-vue';
import { resolve } from 'path';
import { copyFileSync, mkdirSync, existsSync, readdirSync, renameSync, rmSync } from 'fs';

// Copy public directory to dist and fix output structure
function copyPublicPlugin(): PluginOption {
	return {
		name: 'copy-public',
		closeBundle() {
			const publicDir = resolve(__dirname, 'public');
			const distDir = resolve(__dirname, 'dist');

			function copyRecursive(src: string, dest: string) {
				if (!existsSync(src)) return;

				const entries = readdirSync(src, { withFileTypes: true });
				for (const entry of entries) {
					const srcPath = resolve(src, entry.name);
					const destPath = resolve(dest, entry.name);

					if (entry.isDirectory()) {
						if (!existsSync(destPath)) {
							mkdirSync(destPath, { recursive: true });
						}
						copyRecursive(srcPath, destPath);
					} else {
						copyFileSync(srcPath, destPath);
					}
				}
			}

			copyRecursive(publicDir, distDir);

			// Move ui files from src/ui to ui
			const srcUiDir = resolve(distDir, 'src/ui');
			const destUiDir = resolve(distDir, 'ui');
			if (existsSync(srcUiDir)) {
				if (!existsSync(destUiDir)) {
					mkdirSync(destUiDir, { recursive: true });
				}
				const entries = readdirSync(srcUiDir);
				for (const entry of entries) {
					renameSync(resolve(srcUiDir, entry), resolve(destUiDir, entry));
				}
				// Clean up src directory
				try {
					rmSync(resolve(distDir, 'src'), { recursive: true, force: true });
				} catch {
					// Ignore cleanup errors
				}
			}
		},
	};
}

export default defineConfig({
	plugins: [
		vue(),
		copyPublicPlugin(),
	],
	resolve: {
		alias: {
			'@': resolve(__dirname, 'src'),
		},
	},
	base: './',  // Use relative paths for assets
	build: {
		outDir: 'dist',
		emptyOutDir: true,
		target: 'esnext',
		minify: false,
		sourcemap: false,
		rollupOptions: {
			input: {
				'background/sw': resolve(__dirname, 'src/background/sw.ts'),
				'content/index': resolve(__dirname, 'src/content/index.ts'),
				ui: resolve(__dirname, 'src/ui/index.html'),
			},
			output: {
				entryFileNames: '[name].js',
				chunkFileNames: 'assets/[name]-[hash].js',
				assetFileNames: (assetInfo) => {
					const name = assetInfo.name ?? '';
					// CSS files
					if (name.endsWith('.css')) {
						// Content styles
						if (name.includes('index') && !name.includes('ui')) {
							return 'content/styles.css';
						}
						return 'assets/[name]-[hash][extname]';
					}
					return 'assets/[name]-[hash][extname]';
				},
			},
		},
	},
	css: {
		preprocessorOptions: {
			scss: {
				api: 'modern-compiler',
			},
		},
	},
});
