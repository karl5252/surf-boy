// utils/DeviceDetection.js
export class DeviceDetection {
    static isMobile(game) {
        // Check multiple indicators
        const hasTouch = game.device.input.touch;
        const isSmallScreen = game.scale.width < 768 || game.scale.height < 600;
        const isMobileUA = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

        // Mobile if touch AND (small screen OR mobile user agent)
        return hasTouch && (isSmallScreen || isMobileUA);
    }

    static getDeviceType(game) {
        if (this.isMobile(game)) {
            return 'mobile';
        }
        return 'desktop';
    }
}