{
  pkgs ? import <nixpkgs> { },
}:

pkgs.mkShell {
  packages = with pkgs; [
    nodejs
    nodePackages.pnpm
    typescript-language-server
  ];
}
