actor {
  var highScore = 0;

  public shared ({ caller }) func updateHighScore(score : Nat) : async () {
    if (score > highScore) {
      highScore := score;
    };
  };

  public query ({ caller }) func getHighScore() : async Nat {
    highScore;
  };
};
