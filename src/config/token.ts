/*
    Mainnet Token Addresses
*/
export const mainnetLockTokenAddress = {
    USDT: "0x0000000000000000000000000000000000000000",
    WBTC: "0x0000000000000000000000000000000000000000",
    WETH: "0x0000000000000000000000000000000000000000",
}

/*
    Sepolia Testnet Token Addresses
*/
export const testnetLockTokenAddress = {
    USDT: "0x0000000000000000000000000000000000000000",
    WBTC: "0x0000000000000000000000000000000000000000",
}

export const lockTokenAddress = import.meta.env.VITE_ENVIRONMENT === 'sepolia-testnet' ? testnetLockTokenAddress : mainnetLockTokenAddress