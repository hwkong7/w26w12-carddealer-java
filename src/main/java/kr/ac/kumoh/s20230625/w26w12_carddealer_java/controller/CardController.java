package kr.ac.kumoh.s20230625.w26w12_carddealer_java.controller;

import kr.ac.kumoh.s20230625.w26w12_carddealer_java.model.Card;
import kr.ac.kumoh.s20230625.w26w12_carddealer_java.service.CardService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

import java.util.List;

@Controller
public class CardController {

    private final CardService service;

    public CardController(CardService service) {
        this.service = service;
    }

    @GetMapping("/cards/random")
    public String getRandomCards(Model model) {
        service.dealCards();

        List<Card> cards = service.getCards();

        model.addAttribute(
                "cards",
                cards.stream()
                        .map(Card::getImageName)
                        .toList()
        );

        return "cards";
    }
}