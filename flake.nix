{
  description = "Worldforge development shell and static site";

  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixos-26.11";

  outputs = { self, nixpkgs }:
    let
      forAllSystems = nixpkgs.lib.genAttrs [
        "x86_64-linux"
        "aarch64-linux"
        "aarch64-darwin"
      ];
      manifest = builtins.fromJSON (builtins.readFile ./package.json);
    in
    {
      devShells = forAllSystems (system: {
        default = nixpkgs.legacyPackages.${system}.mkShell {
          packages = [ nixpkgs.legacyPackages.${system}.nodejs_22 ];
        };
      });

      packages = forAllSystems (system:
        let pkgs = nixpkgs.legacyPackages.${system}; in
        {
          default = pkgs.buildNpmPackage {
            pname = manifest.name;
            inherit (manifest) version;
            src = ./.;
            nodejs = pkgs.nodejs_22;
            npmDeps = pkgs.importNpmLock { npmRoot = ./.; };
            inherit (pkgs.importNpmLock) npmConfigHook;

            doCheck = true;
            checkPhase = ''
              runHook preCheck
              npm test
              runHook postCheck
            '';
            installPhase = ''
              runHook preInstall
              cp -r dist "$out"
              runHook postInstall
            '';
          };
        });

      checks = forAllSystems (system: {
        worldforge = self.packages.${system}.default;
      });
    };
}
