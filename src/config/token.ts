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
    USDT: "0x72aF32eeF2BfFD0fd6bB67EcD21163DF115Cf35a",
    WBTC: "0x58924f76D73aa4B995a1f7a7971672eEfC814C22",
}

export const lockTokenAddress = import.meta.env.VITE_ENVIRONMENT === 'sepolia-testnet' ? testnetLockTokenAddress : mainnetLockTokenAddress