/**
 * Offline Storage Module from Steel Abyss Game but simplified for reuse
 * Manages localStorage for offline high scores and game data
 */
import {logger} from "./Logger.js";

const STORAGE_CONFIG = {
    PREFIX: 'submarine_game_',
    KEYS: {
        HIGHSCORES: 'submarine_game_highscores',
        ENDLESS: 'submarine_game_endless',
        VERSION: 'submarine_game_version',
        SETTINGS: 'submarine_game_settings'
    },
    MAX_SCORES_PER_MODE: 100,
    DEFAULT_LIMIT: 50,
    SCHEMA_VERSION: '1'
}

export class OfflineStorage {
    // Initialize offline storage (create empty arrays if needed)
    static initialize() {

        logger.log('Initializing offline storage...')

        this.logStorageStats()
    }

    // Get storage key for a game mode
    static getStorageKey(mode) {
        return mode === 'endless' ? STORAGE_CONFIG.KEYS.ENDLESS : STORAGE_CONFIG.KEYS.HIGHSCORES
    }

    // Load scores from localStorage
    static loadScores(mode = 'highscores', limit = STORAGE_CONFIG.DEFAULT_LIMIT) {

        const key = this.getStorageKey(mode)

        try {
            const scoresJson = localStorage.getItem(key)
            const scores = scoresJson ? JSON.parse(scoresJson) : []

            logger.log(`Loaded ${scores.length} scores from offline storage (${mode})`)

            // Sort by score (highest first) and apply limit
            return scores.sort((a, b) => b.score - a.score).slice(0, limit)
        } catch (error) {
            logger.error(' Error loading offline scores:', error)
            return []
        }
    }

    // Save a new score to localStorage
    static saveScore(playerName, score, mode = 'highscores') {

        const key = this.getStorageKey(mode)

        try {
            // Load existing scores
            const scoresJson = localStorage.getItem(key)
            const scores = scoresJson ? JSON.parse(scoresJson) : []

            // Create new score entry
            const newScore = {
                id: Date.now().toString(),
                name: playerName.trim() || 'Anonymous',
                score: parseInt(score) || 0,
                timestamp: Date.now()
            }

            // Add to array
            scores.push(newScore)

            // Sort by score (highest first) and keep only top scores
            scores.sort((a, b) => b.score - a.score)
            const trimmedScores = scores.slice(0, STORAGE_CONFIG.MAX_SCORES_PER_MODE)

            // Save back to localStorage
            localStorage.setItem(key, JSON.stringify(trimmedScores))

            logger.log(`Offline score saved: ${playerName} - ${score} (${mode})`)
            logger.log(`Total scores in ${mode}: ${trimmedScores.length}`)

            return true
        } catch (error) {
            logger.error(' Error saving offline score:', error)
            return false
        }
    }

    // Get storage statistics
    static getStats(mode = null) {

        const getModStats = (modeName) => {
            const key = this.getStorageKey(modeName)
            const scoresJson = localStorage.getItem(key)
            const scores = scoresJson ? JSON.parse(scoresJson) : []

            return {
                mode: modeName,
                count: scores.length,
                topScore: scores.length > 0 ? Math.max(...scores.map((s) => s.score)) : 0,
                lastUpdated: scores.length > 0 ? Math.max(...scores.map((s) => s.timestamp)) : null
            }
        }

        if (mode) {
            return getModStats(mode)
        }

        // Return stats for all modes
        return {
            highscores: getModStats('highscores'),
            endless: getModStats('endless'),
            totalStorage: this.getStorageSize()
        }
    }

    // Clear all offline data (for testing/reset)
    static clearAllData() {

        logger.log('🗑Clearing all offline storage data...')

        localStorage.removeItem(STORAGE_CONFIG.KEYS.HIGHSCORES)
        localStorage.removeItem(STORAGE_CONFIG.KEYS.ENDLESS)
        localStorage.removeItem(STORAGE_CONFIG.KEYS.VERSION)

        logger.log('All offline data cleared')
        return true
    }


    // Import data (for backup restoration)
    static importData(exportedData) {

        try {
            if (exportedData.data.highscores) {
                localStorage.setItem(
                    STORAGE_CONFIG.KEYS.HIGHSCORES,
                    JSON.stringify(exportedData.data.highscores)
                )
            }

            if (exportedData.data.endless) {
                localStorage.setItem(STORAGE_CONFIG.KEYS.ENDLESS, JSON.stringify(exportedData.data.endless))
            }

            logger.log('Offline data imported successfully')
            return true
        } catch (error) {
            logger.log('Error importing offline data:', error)
            return false
        }
    }

    // Helper: Get storage size
    static getStorageSize() {
        let totalSize = 0

        Object.values(STORAGE_CONFIG.KEYS).forEach((key) => {
            const item = localStorage.getItem(key)
            if (item) {
                totalSize += item.length
            }
        })

        return {
            bytes: totalSize,
            kb: (totalSize / 1024).toFixed(2),
            mb: (totalSize / (1024 * 1024)).toFixed(4)
        }
    }

    // Helper: Log storage statistics
    static logStorageStats() {
        const stats = this.getStats()
        if (!stats) return

        logger.log('Offline Storage Stats:')
        logger.log(
            `  • Highscores: ${stats.highscores.count} entries (top: ${stats.highscores.topScore})`
        )
        logger.log(`  • Endless: ${stats.endless.count} entries (top: ${stats.endless.topScore})`)
        logger.log(`  • Storage size: ${stats.totalStorage.kb} KB`)
    }

    static getOrCreateUserId() {
        let userId = localStorage.getItem('steel_abyss_user_id')

        if (!userId) {
            userId = `U-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 8)}`
            localStorage.setItem('steel_abyss_user_id', userId)
        }

        return userId
    }
}