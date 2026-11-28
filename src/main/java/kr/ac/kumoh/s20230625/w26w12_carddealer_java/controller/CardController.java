package kr.ac.kumoh.s20230625.w26w12_carddealer_java.controller;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class CardController {

    @GetMapping("/cards/random")
    public String getRandomCards(Model model) {
        model.addAttribute(
                "cards",
                "ace_of_spades.png"
        );
        return "cards";
    }
}