const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("KHCRegistry", () => {
  const record = ["khc-1", "Acme", "Manufacturing", 80, "hash"];

  it("lets the owner verify a champion", async () => {
    const registry = await ethers.deployContract("KHCRegistry");
    await registry.verifyChampion(...record);
    expect(await registry.getVerifiedChampionsCount()).to.equal(1);
  });

  it("rejects everyone else", async () => {
    const registry = await ethers.deployContract("KHCRegistry");
    const [, stranger] = await ethers.getSigners();
    await expect(registry.connect(stranger).verifyChampion(...record))
      .to.be.revertedWith("KHCRegistry: caller is not the owner");
  });
});
