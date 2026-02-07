package com.insurance.demo;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/policies")
public class PolicyController {

    @Autowired
    private PolicyRepository policyRepository;

    @GetMapping
    public List<Policy> getAllPolicies() {
        return policyRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Policy> getPolicyById(@PathVariable Long id) {
        return policyRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Policy> createPolicy(@RequestBody Policy policy) {
        Policy savedPolicy = policyRepository.save(policy);
        return new ResponseEntity<>(savedPolicy, HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Policy> updatePolicy(@PathVariable Long id, @RequestBody Policy policyDetails) {
        return policyRepository.findById(id)
                .map(policy -> {
                    policy.setPolicyNumber(policyDetails.getPolicyNumber());
                    policy.setType(policyDetails.getType());
                    policy.setCoverageAmount(policyDetails.getCoverageAmount());
                    policy.setPremium(policyDetails.getPremium());
                    policy.setStartDate(policyDetails.getStartDate());
                    policy.setEndDate(policyDetails.getEndDate());
                    return ResponseEntity.ok(policyRepository.save(policy));
                }).orElse(ResponseEntity.notFound().build());
    }
}