const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("RiftlineRegistry", () => {
  const args = ["ke-0001", "Example Ltd", "Kenya", "Packaging", 80, "abc123"];

  it("lets the owner verify a company and read it back", async () => {
    const r = await ethers.deployContract("RiftlineRegistry");
    await r.verifyCompany(...args);
    expect(await r.count()).to.equal(1);
    const rec = await r.getCompany("ke-0001");
    expect(rec.dossierHash).to.equal("abc123");
    expect(rec.exists).to.equal(true);
  });

  it("updates in place without duplicating the id", async () => {
    const r = await ethers.deployContract("RiftlineRegistry");
    await r.verifyCompany(...args);
    await r.verifyCompany("ke-0001", "Example Ltd", "Kenya", "Packaging", 82, "def456");
    expect(await r.count()).to.equal(1);
  });

  it("rejects everyone but the owner", async () => {
    const r = await ethers.deployContract("RiftlineRegistry");
    const [, stranger] = await ethers.getSigners();
    await expect(r.connect(stranger).verifyCompany(...args)).to.be.revertedWith("RiftlineRegistry: caller is not the owner");
  });
});
