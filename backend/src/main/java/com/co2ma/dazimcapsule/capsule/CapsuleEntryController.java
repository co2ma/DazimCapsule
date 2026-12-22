package com.co2ma.dazimcapsule.capsule;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Tag(name="캡슐", description = "캡슐 전송 데이터")
@RestController
@RequestMapping("/form")
@RequiredArgsConstructor
public class CapsuleEntryController {

    private final CapsuleEntryService capsuleEntryService;

    @Operation(summary = "캡슐 생성일과 개봉일 조회")
    @GetMapping("/{link}")
    public ResponseEntity<CapsuleDates> getCapsule(@PathVariable("link") String link) {
        return ResponseEntity.of(capsuleEntryService.findDates(link));
    }

    @Operation(summary = "캡슐 전송하기", description = "캡슐을 DB로 전송 합니다.")
    @PostMapping("/{link}")
    public ResponseEntity<String> uploadCapsule(@PathVariable("link") String link,
                                                @Valid @RequestBody CapsuleEntryRequestDTO capsuleEntryRequestDTO) {
        System.out.println("===== Controller 진입 =====");
        try{
            capsuleEntryRequestDTO.setUniqueLink(link);
            capsuleEntryService.createCapsule(capsuleEntryRequestDTO);
            return ResponseEntity.ok().body("캡슐 등록 완료");
        } catch (IllegalArgumentException e) {
            System.out.println("Illegal 오류");
            return ResponseEntity.badRequest().body(e.getMessage());
        }
        catch (Exception e){
            System.out.println(e.getMessage());
            return ResponseEntity.internalServerError().body("캡슐 저장 중 오류가 발생했습니다.");
        }
    }
}
